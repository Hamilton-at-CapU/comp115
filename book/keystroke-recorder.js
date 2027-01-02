/*
 * Record how students type their code on the lab pages of the COMP 115 site.
 *
 * On lab pages only (isLab), and only for signed-in students, every
 * change to a code cell is logged with the time it happened, together with
 * runs of a cell, blocked paste attempts, and switching away from the tab.
 * The log is saved to the Appwrite table "keystrokes" every few seconds.
 * The instructor replays it on keystroke-replay.html.
 *
 * Signed-in students see a "Typing recorded" label on lab pages, and the
 * account panel says what is recorded. Nothing is recorded for students who
 * are not signed in, and nothing is recorded on lesson pages.
 *
 * Needs student-accounts.js (loaded before this file, by
 * workflow/add_site_scripts.py) and the "keystrokes" table made by
 * workflow/appwrite_setup.mjs.
 *
 * Each saved row holds one part of one visit to a lab page:
 *   data = { v: 1, started: <ms since 1970>, events: [...] }
 * with each event an array that starts with its time in ms since `started`:
 *   [t, 'f', cell, text]           the cell's whole text (first touch, or after
 *                                   a change that was not typed, such as reset)
 *   [t, 'e', cell, pos, del, ins]  at pos, `del` characters removed, `ins` added
 *   [t, 'r', cell]                 the cell was run
 *   [t, 'R']                       "Run all"
 *   [t, 'p', cell, length]         a blocked paste or drop of `length` characters
 *   [t, 'h'] / [t, 'v']            the tab was hidden / shown again
 */
(function () {
  'use strict';

  // The lab pages. The site's addresses don't keep the labs/ folder
  // (book/labs/Trip_Planner.md is served as /trip-planner), so the build puts
  // the names of the files in book/labs/ here (workflow/add_site_scripts.py),
  // and a page is a lab if the last part of its address is one of them,
  // ignoring case and punctuation. An address with /labs/ in it also counts.
  var LAB_FILES = []; // filled in by the build
  var RECORD_PAGES = /\/labs\//;
  var TABLE = 'keystrokes';
  var SAVE_EVERY = 5000;           // ms between saves while there is news
  var PART_LIMIT = 60000;          // characters of events per row before a new row
  var NOTICE = 'On lab pages, your typing in the code cells is recorded with ' +
    'the time of each change, so your instructor can replay how you wrote your code.';

  var A = null;        // window.COMP115Accounts
  var rec = null;      // the recording of this visit, once something happens
  var saving = null;   // the save in progress (a promise)
  var label = null;

  function squash(text) { return String(text).toLowerCase().replace(/[^a-z0-9]/g, ''); }

  function isLab(page) {
    if (RECORD_PAGES.test(page)) return true;
    var last = squash(page.split('/').pop());
    return !!last && LAB_FILES.some(function (f) { return squash(f) === last; });
  }

  function accounts() { return A || (A = window.COMP115Accounts || null); }

  function recordsThisPage() {
    var a = accounts();
    return !!(a && isLab(a.page()));
  }

  function active() {
    var a = accounts();
    return !!(a && a.user() && a.cloud() && isLab(a.page()));
  }

  function cellOf(target) {
    var a = accounts();
    if (!a || !target || !target.closest) return null;
    var pre = target.closest('.myst-jp-nb-block .myst-code pre');
    if (!pre) return null;
    var i = a.cells().indexOf(pre);
    return i < 0 ? null : { pre: pre, i: i };
  }

  // The visit being recorded: started on the first event, ended when the
  // student leaves the page or signs out.
  function recording() {
    var a = accounts();
    var user = a.user(), page = a.page();
    if (rec && (rec.user.$id !== user.$id || rec.page !== page)) end();
    if (!rec) {
      rec = {
        id: a.cloud().ID.unique(), user: user, page: page, part: 0,
        started: Date.now(), events: [], size: 0, dirty: false, last: {}
      };
    }
    return rec;
  }

  function log(event) {
    var r = recording();
    event.unshift(Date.now() - r.started);
    r.events.push(event);
    r.size += JSON.stringify(event).length + 1;
    r.dirty = true;
    if (r.size > PART_LIMIT) nextPart();
  }

  // If the cell's text is not what was last recorded (first touch, or put
  // back or reset by student-accounts.js), record its whole text first.
  function check(cell) {
    var r = recording();
    var text = accounts().codeText(cell.pre);
    if (r.last[cell.i] !== text) {
      log(['f', cell.i, text]);
      r.last[cell.i] = text;
    }
  }

  function edited(cell) {
    var r = recording();
    var before = r.last[cell.i];
    var after = accounts().codeText(cell.pre);
    if (before === undefined) { log(['f', cell.i, after]); r.last[cell.i] = after; return; }
    if (before === after) return;
    var p = 0, max = Math.min(before.length, after.length);
    while (p < max && before[p] === after[p]) p++;
    var s = 0;
    while (s < max - p && before[before.length - 1 - s] === after[after.length - 1 - s]) s++;
    log(['e', cell.i, p, before.length - p - s, after.slice(p, after.length - s)]);
    r.last[cell.i] = after;
  }

  // ---- Saving --------------------------------------------------------------

  function rowFor(r) {
    var a = accounts();
    return {
      databaseId: a.config.database,
      tableId: TABLE,
      rowId: (r.id + '_' + r.part).slice(0, 36),
      data: {
        student: r.user.$id,
        name: (r.user.name || '').slice(0, 255),
        email: (r.user.email || '').slice(0, 255),
        page: r.page.slice(0, 255),
        session: r.id,
        part: r.part,
        data: JSON.stringify({ v: 1, started: r.started, events: r.events })
      },
      permissions: [
        a.cloud().Permission.read(a.cloud().Role.user(r.user.$id)),
        a.cloud().Permission.update(a.cloud().Role.user(r.user.$id))
      ]
    };
  }

  // Save a snapshot of a part. Saves run one after another, in order.
  function save(r) {
    if (!r || !r.dirty) return saving || Promise.resolve();
    r.dirty = false;
    var row = rowFor(r);
    var cloud = accounts().cloud();
    var run = function () {
      return cloud.tables.upsertRow(row).catch(function (e) {
        console.warn('COMP 115: could not save the lab recording, will retry', e);
        r.dirty = true; // the next save sends it again (it holds everything)
      });
    };
    saving = (saving || Promise.resolve()).then(run, run);
    return saving;
  }

  // This row is full: save it, and carry on in a new row of the same visit.
  function nextPart() {
    var r = rec;
    var done = { id: r.id, user: r.user, page: r.page, part: r.part,
      started: r.started, events: r.events, dirty: true };
    save(done).then(function () { if (done.dirty) retryLater(done); });
    r.part += 1;
    r.events = [];
    r.size = 0;
  }

  function retryLater(part) {
    setTimeout(function () {
      save(part).then(function () { if (part.dirty) retryLater(part); });
    }, 15000);
  }

  function end() {
    if (!rec) return;
    var r = rec;
    rec = null;
    if (r.events.length) save(r).then(function () { if (r.dirty) retryLater(r); });
  }

  function flush() {
    var r = rec;
    rec = null;
    return save(r);
  }

  // ---- Listening -----------------------------------------------------------
  // Capture-phase listeners on the document run before the cell's own ones in
  // editable-cells.js, so a blocked paste is still seen here.

  document.addEventListener('keydown', function (event) {
    if (!active()) return;
    var cell = cellOf(event.target);
    if (!cell) return;
    check(cell); // Shift+Enter runs by clicking the Run button, logged below
  }, true);

  document.addEventListener('beforeinput', function (event) {
    if (!active()) return;
    var cell = cellOf(event.target);
    if (cell) check(cell);
  }, true);

  document.addEventListener('input', function (event) {
    if (!active()) return;
    var cell = cellOf(event.target);
    if (cell) edited(cell);
  }, true);

  ['paste', 'drop'].forEach(function (type) {
    document.addEventListener(type, function (event) {
      if (!active()) return;
      var cell = cellOf(event.target);
      if (!cell) return;
      var data = event.clipboardData || event.dataTransfer;
      var text = '';
      try { text = (data && data.getData('text/plain')) || ''; } catch (e) { /* not allowed */ }
      log(['p', cell.i, text.length]);
    }, true);
  });

  document.addEventListener('click', function (event) {
    if (!active()) return;
    var button = event.target.closest && event.target.closest('button');
    if (!button) return;
    var name = button.getAttribute('aria-label') || button.title || '';
    if (/^run all/i.test(name)) { log(['R']); return; }
    if (!/run|execute/i.test(name)) return;
    // The cell of a Run button: the nearest ancestor holding exactly one cell.
    var cells = accounts().cells();
    for (var el = button.parentElement; el && el !== document.body; el = el.parentElement) {
      var pres = el.querySelectorAll('.myst-jp-nb-block .myst-code pre');
      if (pres.length > 1) return;
      if (pres.length === 1) { log(['r', cells.indexOf(pres[0])]); return; }
    }
  }, true);

  document.addEventListener('visibilitychange', function () {
    if (!rec || !active()) return;
    if (document.visibilityState === 'hidden') { log(['h']); save(rec); }
    else log(['v']);
  });

  window.addEventListener('pagehide', function () { if (rec) save(rec); });

  // ---- The "Typing recorded" label -----------------------------------------

  function showLabel() {
    var on = active();
    if (!label) {
      if (!on || !document.body) return;
      label = document.createElement('div');
      label.className = 'c115-rec';
      label.textContent = '\u25CF Typing recorded';
      label.title = NOTICE;
      label.setAttribute('role', 'note');
      label.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:1000;' +
        'font:12px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;color:#b91c1c;' +
        'background:#fff;border:1px solid #fca5a5;border-radius:999px;padding:4px 10px;' +
        'box-shadow:0 1px 4px rgba(0,0,0,.12);cursor:help';
      document.body.appendChild(label);
    }
    label.style.display = on ? 'block' : 'none';
  }

  // Leaving the page (the site changes pages without reloading) or signing
  // out ends the visit; saving happens on a timer.
  setInterval(function () {
    if (rec) {
      var a = accounts();
      var user = a && a.user();
      if (!user || user.$id !== rec.user.$id || a.page() !== rec.page) {
        if (user && user.$id === rec.user.$id) end(); else rec = null; // signed out: flush() already saved
      } else {
        save(rec);
      }
    }
    showLabel();
  }, SAVE_EVERY);
  setInterval(showLabel, 1000);

  window.COMP115Recorder = {
    NOTICE: NOTICE,
    recordsThisPage: recordsThisPage,
    flush: flush
  };
})();
