/*
 * Student accounts and saved work for the COMP 115 site.
 *
 * Every code cell a student edits is saved as they type:
 *   - always in this browser (localStorage), and
 *   - in Appwrite Cloud when the student is signed in, so their work follows
 *     them to any computer.
 * When the student comes back to a page, their edited code is put back.
 *
 * It works with editable-cells.js (which makes the cells editable) and is
 * added to every page by workflow/add_site_scripts.py.
 *
 * Setup: create the Appwrite project with workflow/appwrite_setup.mjs (see
 * docs/student-accounts.md), then put the project ID below. Until a project
 * ID is set, work is saved in the browser only and no sign-in button shows.
 */
(function () {
  'use strict';

  // ---- Configuration: public values, safe to commit -----------------------
  var CONFIG = {
    endpoint: 'https://tor.cloud.appwrite.io/v1', // Toronto region
    project: '6b20c7a600122733d69b',                                   // Appwrite project ID
    database: 'comp115',
    table: 'progress'
  };
  // -------------------------------------------------------------------------

  var CELL_SELECTOR = '.myst-jp-nb-block .myst-code pre';
  var SAVE_DELAY = 2000;    // ms after the last keystroke before saving online
  var RETRY_DELAY = 15000;  // ms before retrying a failed save

  // Saved work stores the version (v) of the lessons' cell positions it was
  // made with. When code cells are added to or removed from a page, add 1 to
  // VERSION and list the change here, so that older work follows its cells.
  // 'at' is the position of the first cell removed (or added); 'by' is how many
  // cells were added there (negative: removed). Cells that moved to another page
  // also have 'to', that page, and 'toAt', the position of the first one there.
  // Changes are applied in order, so list a page's changes from the bottom up.
  // 'page' is the address the work was saved under: for a page in RENAMED, list a
  // change made after the renaming under its old addresses as well as its new one.
  var VERSION = 6;
  var CELL_MOVES = [
    { v: 2, page: '/lesson03-conditionals', at: 67, by: -3 }, // "Keyboard input" removed
    { v: 3, page: '/lesson01-basics', at: 72, by: 4 },        // "The input function" examples made runnable
    // Recursion moved from lesson 3 to its own lesson
    { v: 4, page: '/lesson03-conditionals', at: 98, by: -10, to: '/lesson07-recursion', toAt: 29 },
    { v: 4, page: '/lesson03-conditionals', at: 83, by: -2, to: '/lesson07-recursion', toAt: 27 },
    { v: 4, page: '/lesson03-conditionals', at: 76, by: -2, to: '/lesson07-recursion', toAt: 24 },
    { v: 4, page: '/lesson03-conditionals', at: 50, by: -23, to: '/lesson07-recursion', toAt: 1 },
    // Files moved from lesson 6 (now "Collections") to their own lesson
    { v: 5, page: '/lesson06-files-dictionaries', at: 81, by: -1 }, // writing the reversible words to a file removed
    { v: 5, page: '/lesson06-files-dictionaries', at: 61, by: -5, to: '/lesson07-file-io', toAt: 1 },
    // The stack diagrams (and lesson 9's object diagram) are now text, not code cells
    { v: 6, page: '/lesson02-functions', at: 66, by: -2 },
    { v: 6, page: '/lesson02-functions', at: 21, by: -2 },
    { v: 6, page: '/lesson05-sequences', at: 100, by: -2 },
    { v: 6, page: '/lesson07-recursion', at: 15, by: -2 },
    { v: 6, page: '/lesson07-recursion', at: 5, by: -3 },
    { v: 6, page: '/lesson08-recursion', at: 15, by: -2 },
    { v: 6, page: '/lesson08-recursion', at: 5, by: -3 },
    { v: 6, page: '/lesson07-classes', at: 20, by: -2 },
    { v: 6, page: '/lesson07-classes', at: 6, by: -2 },
    { v: 6, page: '/lesson08-classes', at: 20, by: -2 },
    { v: 6, page: '/lesson08-classes', at: 6, by: -2 },
    { v: 6, page: '/lesson09-classes', at: 20, by: -2 },
    { v: 6, page: '/lesson09-classes', at: 6, by: -2 }
  ];

  // Pages whose address changed: new address -> old one. Work saved under the
  // old address is shown on the new page until it has saved work of its own.
  // For a page renamed more than once, list each step: the newest work is found.
  // workflow/add_site_scripts.py sends old links to the new address (REDIRECTS).
  var RENAMED = {
    '/lesson06-collections': '/lesson06-files-dictionaries',
    '/lesson08-recursion': '/lesson07-recursion',
    '/lesson09-classes': '/lesson08-classes',
    '/lesson08-classes': '/lesson07-classes',
    '/lesson10-review': '/lesson09-review',
    '/lesson09-review': '/lesson08-review'
  };

  var here = document.currentScript && document.currentScript.src;
  var BASE = here ? here.replace(/\/[^\/]*$/, '') : '';

  var cloud = null;     // { account, tables, Permission, Role, ID } once loaded
  var user = null;      // the signed-in Appwrite user, or null
  var original = new WeakMap(); // pre -> the cell's code as the page first showed it
  var putBack = new WeakMap();  // pre -> saved code this script put into it
  var pageKey = null;   // the page being shown
  var loadedPage = null; // the page whose saved work has been fetched
  var saved = {};       // page -> saved data to put back into the cells
  var pending = {};     // page -> data not yet saved online
  var saveTimer = null;
  var status = 'idle';  // idle | saving | saved | error
  var ui = null;

  // ---- Helpers -------------------------------------------------------------

  function hash(text) { // FNV-1a, 32-bit, as 8 hex digits
    var h = 0x811c9dc5;
    for (var i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return ('0000000' + h.toString(16)).slice(-8);
  }

  // A page's name in saved work and keystroke recordings: its address, such as
  // '/hello-world', or '/' for the home page.
  function currentPage() {
    return location.pathname.replace(/\/index\.html$/, '').replace(/\.html$/, '').replace(/\/+$/, '') || '/';
  }

  function codeElement(pre) { return pre.querySelector('code') || pre; }

  function codeText(pre) {
    var el = codeElement(pre);
    var text = el.innerText || el.textContent; // innerText is empty for hidden cells
    return text.replace(/ /g, ' ').replace(/\n$/, '');
  }

  function cells() { return Array.prototype.slice.call(document.querySelectorAll(CELL_SELECTOR)); }

  function hydrated(el) {
    return Object.keys(el).some(function (k) { return k.indexOf('__reactFiber') === 0; });
  }

  function storageKey(page) { return 'comp115:' + (user ? user.$id : 'guest') + ':' + page; }

  function readLocal(page) {
    try { return JSON.parse(localStorage.getItem(storageKey(page))); } catch (e) { return null; }
  }

  function writeLocal(page, data) {
    try { localStorage.setItem(storageKey(page), JSON.stringify(data)); } catch (e) { /* full or blocked */ }
  }

  function rowId(page) { return (user.$id + '_' + hash(page)).slice(0, 36); }

  function newer(a, b) {
    if (!a) return b;
    if (!b) return a;
    return (b.saved || 0) > (a.saved || 0) ? b : a;
  }

  // ---- Reading and writing the cells ---------------------------------------

  // Remember each cell's original code, before anything is put back into it.
  function noteOriginals() {
    cells().forEach(function (pre) {
      if (!original.has(pre)) original.set(pre, codeText(pre));
    });
  }

  // The edited cells of this page, as data to save.
  function snapshot() {
    var list = [];
    cells().forEach(function (pre, i) {
      if (!original.has(pre) || !pre.dataset.edited) return;
      var code = codeText(pre);
      var orig = original.get(pre);
      if (code !== orig) list.push({ i: i, h: hash(orig), code: code });
    });
    var data = { v: VERSION, saved: Date.now(), cells: list };
    // Keep edits whose cells are now on another page, for that page to pick up.
    if (saved[pageKey] && saved[pageKey].moved) data.moved = saved[pageKey].moved;
    return data;
  }

  // Work saved before cells were added to or removed from its page, with each
  // edit moved to its cell's new position. Edits to removed cells are dropped,
  // but edits to cells now on another page are kept in 'moved', under that page.
  function upgrade(page, data) {
    if (!data || !data.cells || (data.v || 1) >= VERSION) return data;
    var list = data.cells;
    var moved = data.moved;
    CELL_MOVES.forEach(function (m) {
      if (m.page !== page || m.v <= (data.v || 1)) return;
      if (m.to) {
        var gone = list.filter(function (c) { return c.i >= m.at && c.i < m.at - m.by; })
          .map(function (c) { return { i: c.i - m.at + m.toAt, h: c.h, code: c.code }; });
        if (gone.length) {
          moved = moved || {};
          if (!moved[m.to]) moved[m.to] = { v: m.v, saved: data.saved, cells: [] };
          moved[m.to].cells = moved[m.to].cells.concat(gone);
        }
      }
      list = list.filter(function (c) { return c.i < m.at || c.i >= m.at - m.by; })
        .map(function (c) { return c.i < m.at ? c : { i: c.i + m.by, h: c.h, code: c.code }; });
    });
    var result = { v: VERSION, saved: data.saved, cells: list };
    if (moved) result.moved = moved;
    return result;
  }

  // Put saved code back into the cells it came from. A cell is matched by its
  // position and its original code, so a saved edit is never put into a cell
  // whose code has since changed in the lesson.
  function restore() {
    // The theme can redraw a cell once just after the page loads, which wipes
    // code put back into it. Put it back again until the student types.
    cells().forEach(function (pre) {
      if (!putBack.has(pre) || pre.dataset.typed) return;
      // Compare the exact text: codeText() drops a last line break, so code ending
      // in blank lines would never match and be put back forever, freezing the page.
      if (codeElement(pre).textContent !== putBack.get(pre)) codeElement(pre).textContent = putBack.get(pre);
    });
    var data = saved[pageKey];
    if (!data || !data.cells || !data.cells.length) return;
    var used = {};
    var all = cells();
    all.forEach(function (pre, i) {
      if (pre.dataset.restored || pre.dataset.typed || !original.has(pre)) return;
      if (!hydrated(pre)) return; // wait until the page is live, or React undoes the change
      var h = hash(original.get(pre));
      var match = null;
      data.cells.forEach(function (c, n) {
        if (used[n] || c.h !== h) return;
        if (c.i === i) { match = { c: c, n: n }; return; }
        // A cell that moved in the lesson: only if its old place no longer
        // holds the same code, so it isn't put into a look-alike (empty) cell.
        var there = all[c.i];
        var moved = !there || (original.has(there) && hash(original.get(there)) !== c.h);
        if (!match && moved) match = { c: c, n: n };
      });
      pre.dataset.restored = '1';
      if (!match) return;
      used[match.n] = true;
      codeElement(pre).textContent = match.c.code;
      putBack.set(pre, match.c.code);
      pre.dataset.edited = '1'; // editable-cells.js runs the edited code
    });
  }

  // True once this page's saved work has been fetched and put back, so the
  // cells show the student's own code (lab-submit.js waits for this).
  function ready() {
    if (!pageKey || pageKey !== currentPage() || loadedPage !== pageKey) return false;
    var data = saved[pageKey];
    var all = cells();
    if (!all.length || !all.every(function (pre) { return original.has(pre); })) return false;
    if (!data || !data.cells || !data.cells.length) return true;
    return all.every(function (pre) { return pre.dataset.restored || pre.dataset.typed; });
  }

  // Put every cell of this page back to the lesson's code.
  function resetPage() {
    cells().forEach(function (pre) {
      if (!original.has(pre)) return;
      putBack.delete(pre);
      codeElement(pre).textContent = original.get(pre);
      pre.dataset.edited = '1'; // so the original, not the last edit, is what runs
    });
    changed();
  }

  // ---- Saving --------------------------------------------------------------

  function changed() {
    if (!pageKey) return;
    var data = snapshot();
    saved[pageKey] = data;
    writeLocal(pageKey, data);
    if (cloud && user) {
      pending[pageKey] = data;
      scheduleSave(SAVE_DELAY);
    }
  }

  function scheduleSave(delay) {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, delay);
  }

  async function saveNow() {
    clearTimeout(saveTimer);
    if (!cloud || !user) return;
    var pages = Object.keys(pending);
    if (!pages.length) return;
    setStatus('saving');
    try {
      for (var i = 0; i < pages.length; i++) {
        var page = pages[i], data = pending[page];
        await cloud.tables.upsertRow({
          databaseId: CONFIG.database,
          tableId: CONFIG.table,
          rowId: rowId(page),
          data: { page: page, cells: JSON.stringify(data) },
          permissions: [
            cloud.Permission.read(cloud.Role.user(user.$id)),
            cloud.Permission.update(cloud.Role.user(user.$id)),
            cloud.Permission.delete(cloud.Role.user(user.$id))
          ]
        });
        if (pending[page] === data) delete pending[page];
      }
      setStatus('saved');
    } catch (e) {
      console.warn('COMP 115: could not save your work online', e);
      setStatus('error');
      scheduleSave(RETRY_DELAY);
    }
  }

  // The newest work saved under a page's address, here or online. 'failed' is
  // true if the online copy couldn't be checked.
  async function fetchSaved(page) {
    var best = readLocal(page);
    var failed = false;
    if (cloud && user) {
      try {
        var row = await cloud.tables.getRow({ databaseId: CONFIG.database, tableId: CONFIG.table, rowId: rowId(page) });
        best = newer(best, JSON.parse(row.cells));
      } catch (e) {
        if (!e || e.code !== 404) failed = true;
        if (e && e.code !== 404) console.warn('COMP 115: could not load your saved work', e);
      }
    }
    return { data: upgrade(page, best), failed: failed };
  }

  // Work saved for this page's cells while they were at another address.
  async function fetchEarlier(page) {
    if (RENAMED[page]) {
      var old = await fetchSaved(RENAMED[page]);
      // None there: look where that address's work was before, in turn.
      if (!old.data && !old.failed) old.data = await fetchEarlier(RENAMED[page]);
      return upgrade(page, old.data);
    }
    var from = CELL_MOVES.filter(function (m) { return m.to === page; })[0];
    if (!from) return null;
    var data = (await fetchSaved(from.page)).data;
    return upgrade(page, data && data.moved && data.moved[page]);
  }

  async function loadPage(page) {
    var own = await fetchSaved(page);
    var best = own.data;
    if (!best && !own.failed) best = await fetchEarlier(page);
    if (page === pageKey && best) {
      // Only put back what is newer than anything typed since the page opened.
      saved[page] = newer(saved[page], best);
    }
    if (page === pageKey) loadedPage = page;
  }

  // Signing in on a page you edited while signed out keeps those edits.
  function adoptGuestWork() {
    var prefix = 'comp115:guest:';
    var keys = [];
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && k.indexOf(prefix) === 0) keys.push(k);
    }
    keys.forEach(function (k) {
      var page = k.slice(prefix.length);
      var data;
      try { data = JSON.parse(localStorage.getItem(k)); } catch (e) { data = null; }
      localStorage.removeItem(k);
      if (!data || !data.cells || !data.cells.length) return;
      writeLocal(page, newer(readLocal(page), data));
      pending[page] = readLocal(page);
    });
  }

  function forgetUserWork(id) {
    var prefix = 'comp115:' + id + ':';
    for (var i = localStorage.length - 1; i >= 0; i--) {
      var k = localStorage.key(i);
      if (k && k.indexOf(prefix) === 0) localStorage.removeItem(k);
    }
  }

  // ---- Accounts ------------------------------------------------------------

  function loadSdk() {
    return new Promise(function (resolve, reject) {
      if (window.Appwrite) return resolve(window.Appwrite);
      var s = document.createElement('script');
      s.src = BASE + '/vendor/appwrite.js';
      s.onload = function () { resolve(window.Appwrite); };
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  async function startCloud() {
    var A = await loadSdk();
    var client = new A.Client().setEndpoint(CONFIG.endpoint).setProject(CONFIG.project);
    cloud = {
      account: new A.Account(client),
      tables: new A.TablesDB(client),
      Permission: A.Permission,
      Role: A.Role,
      Query: A.Query,
      ID: A.ID
    };
    try { user = await cloud.account.get(); } catch (e) { user = null; }
    await signedIn();
  }

  async function signedIn() {
    if (user) adoptGuestWork();
    loadedPage = null;
    saved = {};
    cells().forEach(function (pre) { delete pre.dataset.restored; });
    if (pageKey) await loadPage(pageKey);
    restore();
    render();
    if (user) saveNow();
  }

  async function signIn(email, password) {
    await cloud.account.createEmailPasswordSession({ email: email, password: password });
    user = await cloud.account.get();
    await signedIn();
  }

  async function signUp(name, email, password) {
    await cloud.account.create({ userId: cloud.ID.unique(), email: email, password: password, name: name });
    await signIn(email, password);
  }

  async function signOut() {
    await saveNow();
    // keystroke-recorder.js: save the last of the lab recording while signed in
    if (window.COMP115Recorder) { try { await window.COMP115Recorder.flush(); } catch (e) { /* best effort */ } }
    var id = user && user.$id;
    try { await cloud.account.deleteSession({ sessionId: 'current' }); } catch (e) { /* already gone */ }
    user = null;
    if (id) forgetUserWork(id); // shared computers: leave nothing behind
    // Put the lesson's own code back so the next person starts fresh.
    cells().forEach(function (pre) {
      delete pre.dataset.typed;
      delete pre.dataset.restored;
      putBack.delete(pre);
      if (!original.has(pre) || !pre.dataset.edited) return;
      codeElement(pre).textContent = original.get(pre);
    });
    saved = {};
    setStatus('idle');
    render();
  }

  function recoveryParams() {
    var q = new URLSearchParams(location.search);
    return q.get('userId') && q.get('secret') ? { userId: q.get('userId'), secret: q.get('secret') } : null;
  }

  // ---- The sign-in button and panel ----------------------------------------

  var CSS = [
    '.c115-acct{position:fixed;right:16px;bottom:16px;z-index:1000;font:14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1f2937}',
    '.c115-btn{border:1px solid #d1d5db;background:#fff;color:#1f2937;border-radius:999px;padding:6px 14px;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.12)}',
    '.c115-btn:hover{background:#f3f4f6}',
    '.c115-panel{position:absolute;right:0;bottom:44px;width:290px;background:#fff;border:1px solid #d1d5db;border-radius:10px;padding:16px;box-shadow:0 6px 24px rgba(0,0,0,.18)}',
    '.c115-panel h3{margin:0 0 8px;font-size:16px}',
    '.c115-panel p{margin:0 0 10px;font-size:13px;color:#4b5563}',
    '.c115-panel label{display:block;font-size:12px;margin:8px 0 2px;color:#374151}',
    '.c115-panel input{width:100%;box-sizing:border-box;padding:6px 8px;border:1px solid #d1d5db;border-radius:6px;font:inherit;background:#fff;color:#111827}',
    '.c115-primary{width:100%;margin-top:12px;padding:8px;border:0;border-radius:6px;background:#2563eb;color:#fff;font:inherit;cursor:pointer}',
    '.c115-primary:disabled{opacity:.6;cursor:default}',
    '.c115-links{margin-top:10px;font-size:12px;display:flex;justify-content:space-between;gap:8px}',
    '.c115-links a{color:#2563eb;cursor:pointer;text-decoration:underline}',
    '.c115-msg{margin-top:8px;font-size:12px;color:#b91c1c}',
    '.c115-msg.ok{color:#047857}',
    '.c115-secondary{width:100%;margin-top:8px;padding:6px;border:1px solid #d1d5db;border-radius:6px;background:transparent;color:inherit;font:inherit;cursor:pointer}',
    'html.dark .c115-acct{color:#e5e7eb}',
    'html.dark .c115-btn,html.dark .c115-panel{background:#1f2937;color:#e5e7eb;border-color:#4b5563}',
    'html.dark .c115-btn:hover{background:#374151}',
    'html.dark .c115-panel p,html.dark .c115-panel label{color:#9ca3af}',
    'html.dark .c115-panel input{background:#111827;color:#e5e7eb;border-color:#4b5563}',
    'html.dark .c115-links a{color:#93c5fd}'
  ].join('\n');

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') node.textContent = attrs[k];
      else if (k.indexOf('on') === 0) node.addEventListener(k.slice(2), attrs[k]);
      else node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }

  function buildUi() {
    if (ui || !document.body) return;
    document.head.appendChild(el('style', { text: CSS }));
    var root = el('div', { 'class': 'c115-acct' });
    var button = el('button', { 'class': 'c115-btn', type: 'button', onclick: function () {
      ui.open = !ui.open;
      if (ui.open && !ui.mode) ui.mode = user ? 'account' : 'signin';
      render();
    } });
    var panel = el('div', { 'class': 'c115-panel', role: 'dialog', 'aria-label': 'Your account' });
    root.appendChild(panel);
    root.appendChild(button);
    document.body.appendChild(root);
    ui = { root: root, button: button, panel: panel, open: false, mode: null, message: '', ok: false };
    if (recoveryParams()) { ui.open = true; ui.mode = 'reset'; }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && ui.open) { ui.open = false; render(); }
    });
  }

  function setStatus(s) { status = s; render(); }

  function buttonLabel() {
    if (!user) return 'Sign in to save your work';
    if (status === 'saving') return 'Saving…';
    if (status === 'error') return '⚠ Not saved yet, retrying';
    if (status === 'saved') return '✓ Work saved';
    return '✓ Signed in';
  }

  function form(fields, submitLabel, onSubmit) {
    var inputs = {};
    var submit = el('button', { 'class': 'c115-primary', type: 'submit', text: submitLabel });
    var f = el('form', { onsubmit: async function (e) {
      e.preventDefault();
      submit.disabled = true;
      ui.message = '';
      try {
        var values = {};
        Object.keys(inputs).forEach(function (k) { values[k] = inputs[k].value.trim(); });
        await onSubmit(values);
      } catch (err) {
        ui.message = (err && err.message) || 'Something went wrong. Please try again.';
        ui.ok = false;
      }
      submit.disabled = false;
      render();
    } });
    fields.forEach(function (fd) {
      var input = el('input', { name: fd.name, type: fd.type, autocomplete: fd.autocomplete, required: 'required' });
      if (fd.minlength) input.setAttribute('minlength', fd.minlength);
      inputs[fd.name] = input;
      f.appendChild(el('label', { text: fd.label }, [input]));
    });
    f.appendChild(submit);
    return f;
  }

  function link(text, mode) {
    return el('a', { text: text, onclick: function () { ui.mode = mode; ui.message = ''; render(); } });
  }

  var EMAIL = { name: 'email', type: 'email', label: 'Email', autocomplete: 'email' };
  var PASSWORD = { name: 'password', type: 'password', label: 'Password', autocomplete: 'current-password' };
  var NEW_PASSWORD = { name: 'password', type: 'password', label: 'Password (at least 8 characters)', autocomplete: 'new-password', minlength: 8 };

  function render() {
    if (!ui) return;
    ui.button.textContent = buttonLabel();
    ui.panel.style.display = ui.open ? 'block' : 'none';
    if (!ui.open) return;
    if (user && (ui.mode === 'signin' || ui.mode === 'signup')) ui.mode = 'account';
    if (!user && ui.mode === 'account') ui.mode = 'signin';
    var p = ui.panel;
    p.textContent = '';

    if (ui.mode === 'account') {
      p.appendChild(el('h3', { text: user.name || 'Your account' }));
      p.appendChild(el('p', { text: user.email }));
      p.appendChild(el('p', { text: 'Your edited code is saved as you type and comes back when you return, on any computer.' }));
      if (window.COMP115Recorder && window.COMP115Recorder.recordsThisPage()) {
        p.appendChild(el('p', { text: window.COMP115Recorder.NOTICE }));
      }
      p.appendChild(el('button', { 'class': 'c115-secondary', type: 'button', text: 'Reset this page’s code', onclick: function () {
        resetPage();
        ui.message = 'This page’s code is back to the original.';
        ui.ok = true;
        render();
      } }));
      p.appendChild(el('button', { 'class': 'c115-primary', type: 'button', text: 'Sign out', onclick: async function () {
        ui.open = false;
        ui.mode = null;
        await signOut();
      } }));
    } else if (ui.mode === 'signup') {
      p.appendChild(el('h3', { text: 'Create an account' }));
      p.appendChild(el('p', { text: 'Your edited code will be saved, so you can pick up where you left off.' }));
      p.appendChild(form([{ name: 'name', type: 'text', label: 'Name', autocomplete: 'name' }, EMAIL, NEW_PASSWORD], 'Create account', function (v) {
        return signUp(v.name, v.email, v.password);
      }));
      p.appendChild(el('div', { 'class': 'c115-links' }, [link('I already have an account', 'signin')]));
    } else if (ui.mode === 'forgot') {
      p.appendChild(el('h3', { text: 'Reset your password' }));
      p.appendChild(el('p', { text: 'We will email you a link to choose a new password.' }));
      p.appendChild(form([EMAIL], 'Send link', async function (v) {
        await cloud.account.createRecovery({ email: v.email, url: location.origin + location.pathname });
        ui.message = 'Check your email for the link.';
        ui.ok = true;
      }));
      p.appendChild(el('div', { 'class': 'c115-links' }, [link('Back to sign in', 'signin')]));
    } else if (ui.mode === 'reset') {
      p.appendChild(el('h3', { text: 'Choose a new password' }));
      p.appendChild(form([NEW_PASSWORD], 'Save password', async function (v) {
        var r = recoveryParams();
        if (!r) throw new Error('This reset link is incomplete. Ask for a new one.');
        await cloud.account.updateRecovery({ userId: r.userId, secret: r.secret, password: v.password });
        history.replaceState(null, '', location.pathname + location.hash);
        ui.mode = 'signin';
        ui.message = 'Password changed. Sign in with your new password.';
        ui.ok = true;
      }));
    } else {
      p.appendChild(el('h3', { text: 'Sign in' }));
      p.appendChild(el('p', { text: 'Sign in to save your edited code and pick up where you left off on any computer.' }));
      p.appendChild(form([EMAIL, PASSWORD], 'Sign in', function (v) { return signIn(v.email, v.password); }));
      p.appendChild(el('div', { 'class': 'c115-links' }, [link('Create an account', 'signup'), link('Forgot password?', 'forgot')]));
    }
    if (ui.message) p.appendChild(el('div', { 'class': 'c115-msg' + (ui.ok ? ' ok' : ''), text: ui.message }));
  }

  // ---- Start ---------------------------------------------------------------

  // The site changes pages without reloading, so watch for a new page.
  function tick() {
    var page = currentPage();
    if (page !== pageKey) {
      pageKey = page;
      loadedPage = null;
      saved[page] = null;
      loadPage(page).then(restore);
    }
    noteOriginals();
    restore();
  }

  document.addEventListener('input', function (event) {
    var pre = event.target.closest && event.target.closest(CELL_SELECTOR);
    if (!pre) return;
    pre.dataset.typed = '1'; // never overwrite what the student is typing
    changed();
  }, true);

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') saveNow();
  });

  new MutationObserver(function () { noteOriginals(); restore(); })
    .observe(document.documentElement, { childList: true, subtree: true });
  setInterval(tick, 500);
  tick();

  function openPanel() {
    if (!ui) return;
    ui.open = true;
    if (!ui.mode) ui.mode = user ? 'account' : 'signin';
    render();
  }

  // For keystroke-recorder.js, which records typing on lab pages,
  // lab-submit.js, which submits a lab page's code, and editable-cells.js,
  // which saves before it restarts Python.
  window.COMP115Accounts = {
    config: CONFIG,
    user: function () { return user; },
    cloud: function () { return cloud; },
    page: function () { return pageKey || currentPage(); },
    cells: cells,
    codeText: codeText,
    starter: function (pre) { return original.get(pre); }, // the lesson's own code
    ready: ready,
    openPanel: openPanel,
    save: saveNow
  };

  if (CONFIG.project) {
    var startUi = function () { buildUi(); render(); };
    if (document.body) startUi(); else document.addEventListener('DOMContentLoaded', startUi);
    startCloud().catch(function (e) { console.warn('COMP 115: accounts are unavailable', e); });
  }
})();
