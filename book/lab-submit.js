/*
 * Submit a lab from the COMP 115 site.
 *
 * Lab pages end with a box that looks like the "Start Python" one (it uses the
 * styles of the start banner in editable-cells.js). Its "Create submission link" button
 * saves a copy of the page's code cells, and the output showing under
 * them, to the Appwrite table "submissions". The student gets a link to that
 * copy (submission.html?id=...) to paste into the Moodle assignment.
 *
 * Each submission is a new row with its own link. The site never changes a
 * row once it is made, so a link always shows what was submitted; to hand in
 * newer code a student submits again and gets a new link. A row can be read
 * by the student who made it and by the "instructors" team only.
 *
 * Needs student-accounts.js and keystroke-recorder.js (which knows the lab
 * pages), loaded before this file by workflow/add_site_scripts.py, and the
 * "submissions" table made by workflow/appwrite_setup.mjs.
 *
 * A row's data = { v: 1, title, authors, sources, cells: [
 *   { heading, code, changed, output, images: [data URLs] }, ...] }
 */
(function () {
  'use strict';

  var TABLE = 'submissions';
  var SETUP_MARK = '# Sets up Python to run in your browser'; // that cell is left out
  var OUTPUT_LIMIT = 20000;   // characters of output kept for each cell
  var IMAGE_LIMIT = 300000;   // characters in one drawing (as a data URL)
  var IMAGES_LIMIT = 3000000; // characters in all the drawings together

  var here = document.currentScript && document.currentScript.src;
  var BASE = here ? here.replace(/\/[^\/]*$/, '') : location.origin;

  var box = null;
  var dialog = null;
  var shownFor = null; // the page and student the dialog was opened for

  function accounts() { return window.COMP115Accounts || null; }

  function onLab() {
    var a = accounts();
    return !!(a && a.config.project && window.COMP115Recorder && window.COMP115Recorder.recordsThisPage());
  }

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

  function linkTo(id) { return BASE + '/submission.html?id=' + encodeURIComponent(id); }

  // ---- Reading the page ----------------------------------------------------

  function headingText(h) {
    var copy = h.cloneNode(true);
    copy.querySelectorAll('a, button').forEach(function (x) { // the theme's "#" links
      if (/^[#¶\s]*$/.test(x.textContent)) x.remove();
    });
    return copy.textContent.trim();
  }

  function pageTitle() {
    var h1 = document.querySelector('article h1, main h1, h1');
    return (h1 && headingText(h1)) || document.title;
  }

  // The nearest heading above a cell.
  function headingAbove(pre) {
    var found = '';
    document.querySelectorAll('h1, h2, h3, h4').forEach(function (h) {
      if (h.compareDocumentPosition(pre) & Node.DOCUMENT_POSITION_FOLLOWING) found = headingText(h);
    });
    return found;
  }

  function readOutput(pre, room) {
    var result = { output: '', images: [] };
    var block = pre.closest('.myst-jp-nb-block');
    var area = block && block.querySelector('[data-thebe-active-ref]');
    if (!area) return result;
    result.output = area.innerText.trim().slice(0, OUTPUT_LIMIT);
    area.querySelectorAll('svg, img').forEach(function (pic) {
      if (pic.parentElement.closest('svg')) return;
      var url;
      if (pic.nodeName.toLowerCase() === 'svg') {
        url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(pic));
      } else url = pic.src;
      if (!/^data:image\//.test(url) || url.length > IMAGE_LIMIT || url.length > room.left) return;
      room.left -= url.length;
      result.images.push(url);
    });
    return result;
  }

  function readCells() {
    var a = accounts();
    var room = { left: IMAGES_LIMIT };
    return a.cells().filter(function (pre) {
      return (a.starter(pre) || '').trim().indexOf(SETUP_MARK) !== 0;
    }).map(function (pre) {
      var code = a.codeText(pre);
      var out = readOutput(pre, room);
      return { heading: headingAbove(pre), code: code, changed: code !== a.starter(pre),
        output: out.output, images: out.images };
    });
  }

  // ---- Saving --------------------------------------------------------------

  function newId() { // 128 random bits
    var bytes = crypto.getRandomValues(new Uint8Array(16));
    return Array.prototype.map.call(bytes, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }

  async function submit(authors, sources, cells) {
    var a = accounts(), user = a.user(), cloud = a.cloud();
    return cloud.tables.createRow({
      databaseId: a.config.database,
      tableId: TABLE,
      rowId: newId(),
      data: {
        student: user.$id,
        name: (user.name || '').slice(0, 255),
        email: (user.email || '').slice(0, 255),
        page: a.page().slice(0, 255),
        data: JSON.stringify({ v: 1, title: pageTitle(), authors: authors, sources: sources, cells: cells })
      },
      // Read only: nobody gets permission to change or delete it.
      permissions: [cloud.Permission.read(cloud.Role.user(user.$id))]
    });
  }

  async function earlier() {
    var a = accounts(), Q = a.cloud().Query;
    var res = await a.cloud().tables.listRows({
      databaseId: a.config.database, tableId: TABLE,
      queries: [Q.select(['$id', '$createdAt']), Q.equal('page', a.page()), Q.equal('student', a.user().$id),
        Q.orderDesc('$createdAt'), Q.limit(20)]
    });
    return res.rows;
  }

  // ---- The button and dialog -----------------------------------------------

  var CSS = [
    '.c115-submit-box{border-radius:12px;padding-top:14px;padding-bottom:14px;margin-top:32px;margin-bottom:0;display:flow-root}',
    '.c115-submit-box p{margin:0}',
    '.c115-dlg{width:min(460px,calc(100vw - 32px));max-height:calc(100vh - 48px);overflow:auto;box-sizing:border-box;margin:auto;padding:20px;border:1px solid #d1d5db;border-radius:12px;background:#fff;color:#1f2937;font:14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.25)}',
    '.c115-dlg::backdrop{background:rgba(0,0,0,.4)}',
    '.c115-dlg h3{margin:0 0 8px;font-size:18px;font-weight:600}',
    '.c115-dlg p{margin:0 0 10px}',
    '.c115-dlg label{display:block;margin:10px 0 0;font-weight:600}',
    '.c115-dlg label span{font-weight:400;color:#6b7280}',
    '.c115-dlg textarea,.c115-dlg input{display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:7px 9px;border:1px solid #d1d5db;border-radius:6px;font:inherit;font-weight:400;background:#fff;color:#111827}',
    '.c115-row{display:flex;gap:8px;justify-content:flex-end;margin-top:16px}',
    '.c115-row button,.c115-copy{padding:7px 14px;border:1px solid #d1d5db;border-radius:6px;background:transparent;color:inherit;font:inherit;cursor:pointer}',
    '.c115-row button.go,.c115-copy{background:#2563eb;border-color:#2563eb;color:#fff}',
    '.c115-row button:disabled{opacity:.6;cursor:default}',
    '.c115-copy{width:100%;margin-top:8px}',
    '.c115-warn{color:#b45309}',
    '.c115-bad{color:#b91c1c}',
    '.c115-old{margin-top:14px;padding-top:10px;border-top:1px solid #e5e7eb;font-size:13px}',
    '.c115-old ul{margin:4px 0 0;padding-left:18px;list-style:disc}',
    '.c115-dlg a{color:#2563eb;text-decoration:underline}',
    'html.dark .c115-dlg{background:#1f2937;color:#e5e7eb;border-color:#4b5563}',
    'html.dark .c115-dlg textarea,html.dark .c115-dlg input{background:#111827;color:#e5e7eb;border-color:#4b5563}',
    'html.dark .c115-dlg label span{color:#9ca3af}',
    'html.dark .c115-dlg a{color:#93c5fd}',
    'html.dark .c115-warn{color:#fbbf24}',
    'html.dark .c115-bad{color:#fca5a5}'
  ].join('\n');

  function build() {
    document.head.appendChild(el('style', { text: CSS }));
    box = el('div', { 'class': 'c115-start c115-submit-box', role: 'region', 'aria-label': 'Submit your lab' }, [el('p', {}, [
      el('button', { 'class': 'c115-power c115-submit', type: 'button', text: 'Create submission link', onclick: open }),
      el('strong', { text: 'Submit your lab: ' }),
      document.createTextNode('sign in, run your code one last time, then press '),
      el('strong', { text: 'Create submission link' }),
      document.createTextNode('. Paste the link you get into the assignment on Moodle. If you change your code later, create a new link and paste that one.')
    ])]);
    dialog = el('dialog', { 'class': 'c115-dlg', 'aria-label': 'Create submission link' });
    document.body.appendChild(dialog);
  }

  function who() { var a = accounts(); return a.page() + ' ' + (a.user() ? a.user().$id : ''); }

  function show(children) {
    dialog.textContent = '';
    children.forEach(function (c) { if (c) dialog.appendChild(c); });
    if (!dialog.open) dialog.showModal();
  }

  function closeButton(text) {
    return el('button', { type: 'button', text: text, onclick: function () { dialog.close(); } });
  }

  function when(row) { return new Date(row.$createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }); }

  function open() {
    var a = accounts();
    shownFor = who();
    if (!a.cloud()) {
      show([el('h3', { text: 'Create submission link' }),
        el('p', { text: 'The site can’t reach the account service right now. Check your internet connection, reload the page and try again.' }),
        el('div', { 'class': 'c115-row' }, [closeButton('Close')])]);
      return;
    }
    if (!a.user()) {
      show([el('h3', { text: 'Sign in first' }),
        el('p', { text: 'Your lab is submitted under your account on this site. The code you have typed on this page is kept when you sign in.' }),
        el('div', { 'class': 'c115-row' }, [closeButton('Cancel'),
          el('button', { 'class': 'go', type: 'button', text: 'Sign in', onclick: function () { dialog.close(); a.openPanel(); } })])]);
      return;
    }
    showForm();
  }

  function showForm() {
    var a = accounts();
    var authors = el('textarea', { rows: '2', required: 'required', maxlength: '2000' });
    authors.value = a.user().name || '';
    var sources = el('textarea', { rows: '3', required: 'required', maxlength: '5000',
      placeholder: 'People, websites, books or AI tools that helped, and how. Write “none” if there were none.' });
    var msg = el('p', { 'class': 'c115-bad', role: 'alert' });
    var go = el('button', { 'class': 'go', type: 'submit', text: 'Create link' });
    var note = el('p', {});
    var old = el('div', {});

    if (a.ready()) {
      var cells = readCells();
      var changed = cells.filter(function (c) { return c.changed; }).length;
      if (!changed) {
        note.className = 'c115-warn';
        note.textContent = 'You haven’t changed any code on this page yet.';
      } else if (!cells.some(function (c) { return c.changed && (c.output || c.images.length); })) {
        note.className = 'c115-warn';
        note.textContent = 'Your code has no output showing. To include its output, cancel, run your code, then create the link.';
      }
    }

    var form = el('form', { onsubmit: async function (e) {
      e.preventDefault();
      msg.textContent = '';
      // Never submit starter code because saved work hasn't been put back yet.
      if (who() !== shownFor || !a.ready()) {
        msg.textContent = 'Your saved code is still loading. Wait a few seconds and try again.';
        return;
      }
      go.disabled = true;
      go.textContent = 'Creating link…';
      try {
        var row = await submit(authors.value.trim(), sources.value.trim(), readCells());
        a.save();
        if (who() === shownFor) showDone(row);
      } catch (err) {
        console.warn('COMP 115: could not submit the lab', err);
        msg.textContent = 'Your link was not created. ' + ((err && err.message) || 'Please try again.');
      }
      go.disabled = false;
      go.textContent = 'Create link';
    } }, [
      el('label', { text: 'Author(s) ' }, [el('span', { text: 'everyone in your group' }), authors]),
      el('label', { text: 'Sources of assistance' }, [sources]),
      msg,
      el('div', { 'class': 'c115-row' }, [closeButton('Cancel'), go])
    ]);

    show([el('h3', { text: 'Create submission link' }),
      el('p', { text: pageTitle() + '. This saves a copy of your code and its output as they are now, and gives you a link to paste into Moodle.' }),
      note, form, old]);

    earlier().then(function (rows) {
      if (!rows.length) return;
      old.className = 'c115-old';
      old.appendChild(el('div', { text: 'You have already made a link for this lab. This makes a new one; the earlier ones keep working.' }));
      old.appendChild(el('ul', {}, rows.map(function (r) {
        return el('li', {}, [el('a', { href: linkTo(r.$id), target: '_blank', rel: 'noopener', text: when(r) })]);
      })));
    }).catch(function (err) { console.warn('COMP 115: could not list earlier submissions', err); });
  }

  function showDone(row) {
    var url = linkTo(row.$id);
    var box = el('input', { type: 'text', readonly: 'readonly', 'aria-label': 'Link to your submission', onfocus: function () { box.select(); } });
    box.value = url;
    var copy = el('button', { 'class': 'c115-copy', type: 'button', text: 'Copy link', onclick: async function () {
      try {
        await navigator.clipboard.writeText(url);
        copy.textContent = '✓ Copied';
      } catch (e) {
        box.focus();
        box.select();
        copy.textContent = 'Press Ctrl+C (⌘C on a Mac) to copy';
      }
    } });
    show([el('h3', { text: 'Saved. One more step' }),
      el('p', { text: 'Paste this link into the assignment on Moodle. Your lab is not handed in until you do.' }),
      box, copy,
      el('p', { 'class': 'c115-old', text: 'Submitted ' + when(row) + '. Only you and your instructor can open the link. If you change your code, create a new link and use that one.' }),
      el('div', { 'class': 'c115-row' }, [
        el('a', { href: url, target: '_blank', rel: 'noopener', text: 'See what was submitted', style: 'margin:auto auto auto 0' }),
        closeButton('Done')])]);
  }

  // Keep the box at the end of the lab, just above the links to the previous
  // and next pages. Wait until the theme's page is live, or it is removed.
  function place() {
    var links = document.querySelector('article .myst-footer-links');
    if (!links || !Object.keys(links).some(function (k) { return k.indexOf('__reactFiber') === 0; })) return;
    if (box.nextSibling !== links) links.parentNode.insertBefore(box, links);
  }

  // The site changes pages without reloading, so keep checking.
  function tick() {
    if (!document.body) return;
    var on = onLab();
    if (!box) { if (!on) return; build(); }
    if (on) place(); else box.remove();
    if (dialog.open && (!on || who() !== shownFor)) dialog.close();
  }
  setInterval(tick, 500);
})();
