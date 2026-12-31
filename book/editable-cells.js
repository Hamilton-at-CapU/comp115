/*
 * Make the code cells of the COMP 115 site editable.
 *
 * The MyST book theme shows code cells read-only, even when Python is running
 * in the page. This script makes every code block editable and, just before a
 * cell runs, copies the edited text into the cell that the theme executes.
 *
 * It is added to every page by the build (see .github/workflows/deploy-book.yml).
 * Shift+Enter in a cell runs it.
 *
 * Code cells get Python syntax highlighting that stays up to date as students
 * type (see the "Syntax highlighting" section below).
 *
 * Pressing the power button also runs the page's hidden setup cell once Python
 * is ready, so students start a page with one click (see "One-step start").
 * The "Start Python" note and setup cell are shaded as one header block with a
 * "Start Python" button that stands in for the theme's power button (see
 * "Start banner").
 *
 * "Reset notebook and restart kernel" reloads the page and starts Python again
 * (see "Restart"), because the theme's own restart leaves the cells dead.
 *
 * Students type their code: pasting and dropping text into a cell are blocked.
 * This is a speed bump, not real protection (the browser's developer tools get
 * around it). Set BLOCK_PASTE to false to allow pasting again.
 */
(function () {
  'use strict';

  var RUN_SELECTOR = 'button[aria-label="Run cell"]';
  var BLOCK_PASTE = true;
  var PASTE_MESSAGE = 'Pasting is turned off in code cells. Type your code.';

  // The theme keeps each cell (an object with `source` and `execute()`) in
  // React state. Find it by walking up from the cell's Run button.
  function findCell(button) {
    var key = Object.keys(button).find(function (k) { return k.indexOf('__reactFiber') === 0; });
    var fiber = key && button[key];
    for (var d = 0; fiber && d < 15; d++, fiber = fiber.return) {
      var state = fiber.memoizedState;
      for (var i = 0; state && i < 20; i++, state = state.next) {
        var cell = search(state.memoizedState, 0);
        if (cell) return cell;
      }
    }
    return null;
  }

  function search(value, depth) {
    if (!value || typeof value !== 'object' || depth > 3) return null;
    if (typeof value.execute === 'function' && 'source' in value) return value;
    var keys = Object.keys(value).slice(0, 20);
    for (var i = 0; i < keys.length; i++) {
      var found;
      try { found = search(value[keys[i]], depth + 1); } catch (e) { found = null; }
      if (found) return found;
    }
    return null;
  }

  // The code block that belongs to a Run button: the nearest ancestor that
  // holds exactly one code block (outputs are ignored).
  function findCode(button) {
    for (var el = button.parentElement; el && el !== document.body; el = el.parentElement) {
      var pres = el.querySelectorAll('.myst-code pre');
      if (pres.length === 1) return pres[0];
      if (pres.length > 1) return null;
    }
    return null;
  }

  function codeText(pre) {
    var text = (pre.querySelector('code') || pre).innerText;
    return text.replace(/ /g, ' ').replace(/\n$/, '');
  }

  // Copy the edited text of every cell into the cells the theme will execute.
  function syncAll() {
    document.querySelectorAll(RUN_SELECTOR).forEach(function (button) {
      var pre = findCode(button);
      if (!pre || !pre.dataset.edited) return;
      var cell = findCell(button);
      if (cell) cell.source = codeText(pre);
    });
  }

  // Tell input-box.js which cell is about to run, and the code it runs.
  function announceRun(button) {
    var pre = findCode(button);
    var cell = pre && findCell(button);
    if (!cell) return;
    document.dispatchEvent(new CustomEvent('comp115:run', { detail: { pre: pre, code: String(cell.source) } }));
  }

  function makeEditable(pre) {
    if (pre.dataset.editable) return;
    pre.dataset.editable = '1';
    var target = pre.querySelector('code') || pre;
    try { target.contentEditable = 'plaintext-only'; } catch (e) { target.contentEditable = 'true'; }
    if (target.contentEditable !== 'plaintext-only') target.contentEditable = 'true';
    target.spellcheck = false;
    target.setAttribute('autocorrect', 'off');
    target.setAttribute('autocapitalize', 'off');
    target.style.outline = 'none';
    target.style.whiteSpace = 'pre';
    target.style.minHeight = '1.5em';
    target.style.display = 'block';
    pre.style.cursor = 'text';
    pre.title = 'You can edit this code. Shift+Enter runs it.';
    target.addEventListener('input', function () { pre.dataset.edited = '1'; });
    if (BLOCK_PASTE) blockPaste(target);
    watchHighlight(target);
    target.addEventListener('keydown', function (event) {
      if (event.key === 'Tab') {
        event.preventDefault();
        document.execCommand('insertText', false, '    ');
      } else if (event.key === 'Enter' && event.shiftKey) {
        event.preventDefault();
        var button = runButtonFor(pre);
        if (button) button.click();
      }
    });
  }

  // Block every way of inserting text other than typing: paste (keyboard,
  // menu, middle click), drag-and-drop, and the browser's beforeinput events
  // for both, which also cover paste buttons on phone keyboards.
  function blockPaste(target) {
    function stop(event) {
      event.preventDefault();
      event.stopPropagation();
      if (event.type !== 'dragover' && event.type !== 'dragenter') showNotice(target);
    }
    ['paste', 'drop', 'dragover', 'dragenter'].forEach(function (type) {
      target.addEventListener(type, stop, true);
    });
    target.addEventListener('beforeinput', function (event) {
      var type = event.inputType || '';
      if (type === 'insertFromPaste' || type === 'insertFromPasteAsQuotation' ||
          type === 'insertFromDrop') {
        stop(event);
      }
    }, true);
  }

  var noticeTimer = null;
  function showNotice(target) {
    var note = document.getElementById('comp115-paste-notice');
    if (!note) {
      note = document.createElement('div');
      note.id = 'comp115-paste-notice';
      note.setAttribute('role', 'status');
      note.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);' +
        'background:#b91c1c;color:#fff;padding:8px 14px;border-radius:6px;' +
        'font:14px/1.4 system-ui,sans-serif;z-index:10000;box-shadow:0 2px 8px rgba(0,0,0,.3);' +
        'pointer-events:none;';
      document.body.appendChild(note);
    }
    note.textContent = PASTE_MESSAGE;
    note.style.display = 'block';
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(function () { note.style.display = 'none'; }, 2500);
  }

  // ---- Syntax highlighting -------------------------------------------------
  //
  // The theme colours a cell's starter code once, but anything typed (and any
  // saved code put back by student-accounts.js) is plain text. So the cells
  // are coloured with the browser's CSS Custom Highlight API instead: it
  // paints colours over ranges of text without changing the page's elements,
  // so the text students edit, save and get recorded stays exactly as it was.
  // Browsers without the API (pre-2023 Safari, pre-2025 Firefox) keep the
  // theme's colouring.

  var HL = window.CSS && CSS.highlights && typeof Highlight === 'function';
  var HL_TYPES = ['keyword', 'constant', 'builtin', 'string', 'comment', 'number',
                  'defname', 'decorator'];
  var highlights = {};
  var cellRanges = new WeakMap(); // code element -> ranges it has in `highlights`
  var pending = new Set();
  var frame = 0;

  var KEYWORDS = toSet('and as assert async await break class continue def del elif else ' +
    'except finally for from global if import in is lambda nonlocal not or pass raise ' +
    'return try while with yield');
  var CONSTANTS = toSet('True False None');
  var BUILTINS = toSet('abs all any ascii bin bool breakpoint bytearray bytes callable chr ' +
    'classmethod complex delattr dict dir divmod enumerate eval exec filter float format ' +
    'frozenset getattr globals hasattr hash help hex id input int isinstance issubclass ' +
    'iter len list locals map max memoryview min next object oct open ord pow print ' +
    'property range repr reversed round set setattr slice sorted staticmethod str sum ' +
    'super tuple type vars zip self Exception ValueError TypeError KeyError IndexError ' +
    'NameError ZeroDivisionError AttributeError RuntimeError StopIteration');

  function toSet(words) {
    var set = Object.create(null);
    words.split(' ').forEach(function (w) { set[w] = true; });
    return set;
  }

  // Split Python source into coloured tokens: [{type, start, end}, ...].
  var TOKEN = new RegExp([
    '(#[^\\n]*)',                                                      // 1 comment
    '((?:[rRbBuUfF]{1,2})?(?:\'\'\'[\\s\\S]*?(?:\'\'\'|$)|"""[\\s\\S]*?(?:"""|$)' +
      '|\'(?:\\\\.|[^\'\\\\\\n])*\'?|"(?:\\\\.|[^"\\\\\\n])*"?))',  // 2 string
    '(@[A-Za-z_][\\w.]*)',                                            // 3 decorator
    '((?:0[xXoObB][\\da-fA-F_]+|(?:\\d[\\d_]*\\.?[\\d_]*|\\.\\d[\\d_]*)(?:[eE][+-]?\\d+)?)[jJ]?)', // 4 number
    '([A-Za-z_\\u00C0-\\uFFFF][\\w\\u00C0-\\uFFFF]*)'                 // 5 name
  ].join('|'), 'g');

  function tokenize(text) {
    var tokens = [];
    var afterDef = false;
    var m;
    TOKEN.lastIndex = 0;
    while ((m = TOKEN.exec(text))) {
      var type = null;
      if (m[1]) type = 'comment';
      else if (m[2]) type = 'string';
      else if (m[3]) type = 'decorator';
      else if (m[4]) type = 'number';
      else if (m[5]) {
        var word = m[5];
        if (afterDef) type = 'defname';
        else if (KEYWORDS[word]) type = 'keyword';
        else if (CONSTANTS[word]) type = 'constant';
        else if (BUILTINS[word] && text.charAt(m.index - 1) !== '.') type = 'builtin';
        afterDef = word === 'def' || word === 'class';
        if (type) tokens.push({ type: type, start: m.index, end: m.index + word.length });
        continue;
      }
      afterDef = false;
      tokens.push({ type: type, start: m.index, end: m.index + m[0].length });
    }
    return tokens;
  }

  // The text of a cell, with a map from text offsets back to the DOM. Some
  // browsers put <br> elements in edited text; they count as newlines.
  function textMap(el) {
    var parts = [];
    var text = '';
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (var node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.nodeType === 3) {
        parts.push({ node: node, start: text.length });
        text += node.data;
      } else if (node.nodeName === 'BR') {
        parts.push({ node: node, start: text.length, br: true });
        text += '\n';
      }
    }
    return { text: text, parts: parts };
  }

  function setBoundary(range, map, offset, isEnd) {
    var parts = map.parts;
    var lo = 0, hi = parts.length - 1;
    while (lo < hi) { // last part that starts at or before offset (before, for an end)
      var mid = (lo + hi + 1) >> 1;
      if (parts[mid].start < offset || (!isEnd && parts[mid].start === offset)) lo = mid; else hi = mid - 1;
    }
    var part = parts[lo];
    if (part.br) {
      if (isEnd) range.setEndAfter(part.node); else range.setStartBefore(part.node);
    } else {
      var at = Math.min(offset - part.start, part.node.data.length);
      if (isEnd) range.setEnd(part.node, at); else range.setStart(part.node, at);
    }
  }

  function highlightCell(el) {
    var old = cellRanges.get(el) || [];
    old.forEach(function (item) { highlights[item.type].delete(item.range); });
    var ranges = [];
    if (el.isConnected) {
      var map = textMap(el);
      if (map.parts.length) {
        tokenize(map.text).forEach(function (token) {
          try {
            var range = document.createRange();
            setBoundary(range, map, token.start, false);
            setBoundary(range, map, token.end, true);
            highlights[token.type].add(range);
            ranges.push({ type: token.type, range: range });
          } catch (e) { /* skip a token we can't place */ }
        });
      }
    }
    cellRanges.set(el, ranges);
  }

  function scheduleHighlight(el) {
    pending.add(el);
    if (frame) return;
    frame = requestAnimationFrame(function () {
      frame = 0;
      var cells = Array.from(pending);
      pending.clear();
      cells.forEach(highlightCell);
    });
  }

  // Colour a cell now and again whenever its text changes: typing, saved
  // code being put back, Reset, or the theme re-rendering it.
  function watchHighlight(el) {
    if (!HL) return;
    new MutationObserver(function () { scheduleHighlight(el); })
      .observe(el, { childList: true, characterData: true, subtree: true });
    scheduleHighlight(el);
  }

  function setUpHighlighting() {
    if (!HL) return;
    HL_TYPES.forEach(function (type) {
      highlights[type] = new Highlight();
      CSS.highlights.set('comp115-' + type, highlights[type]);
    });
    // Colours follow the PyCharm light and dark themes. The theme's own
    // colours are turned off in editable cells so typed and starter code match.
    var light = { keyword: '#0033b3', constant: '#0033b3', builtin: '#871094', string: '#067d17',
                  comment: '#6e6e6e', number: '#1750eb', defname: '#00627a', decorator: '#8a7700' };
    var dark = { keyword: '#cf8e6d', constant: '#cf8e6d', builtin: '#c77dbb', string: '#6aab73',
                 comment: '#8c9096', number: '#2aacb8', defname: '#56a8f5', decorator: '#b3ae60' };
    var css = '.myst-jp-nb-block .myst-code pre[data-editable] code,' +
              '.myst-jp-nb-block .myst-code pre[data-editable] code * {' +
              'color: inherit !important; font-style: normal !important; font-weight: inherit !important; }\n';
    HL_TYPES.forEach(function (type) {
      css += '::highlight(comp115-' + type + ') { color: ' + light[type] + '; }\n';
      css += 'html.dark ::highlight(comp115-' + type + ') { color: ' + dark[type] + '; }\n';
    });
    var style = document.createElement('style');
    style.id = 'comp115-highlight-style';
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }

  function runButtonFor(pre) {
    var buttons = document.querySelectorAll(RUN_SELECTOR);
    for (var i = 0; i < buttons.length; i++) {
      if (findCode(buttons[i]) === pre) return buttons[i];
    }
    return null;
  }

  // Code cells are the code blocks (.myst-code) inside notebook blocks
  // (.myst-jp-nb-block). Plain Markdown code blocks and outputs stay read-only.
  function scan() {
    document.querySelectorAll('.myst-jp-nb-block .myst-code pre').forEach(makeEditable);
  }

  // Run every cell in order, using the edited code. The theme's own
  // "Run all" does not see edits, so it is replaced by this.
  var runningAll = false;
  async function runAll() {
    if (runningAll) return;
    runningAll = true;
    try {
      var buttons = Array.prototype.slice.call(document.querySelectorAll(RUN_SELECTOR));
      for (var i = 0; i < buttons.length; i++) {
        var pre = findCode(buttons[i]);
        var cell = findCell(buttons[i]);
        if (!cell) { buttons[i].click(); continue; }
        if (pre && pre.dataset.edited) cell.source = codeText(pre);
        announceRun(buttons[i]);
        try { await cell.execute(); } catch (e) { /* keep going, like running each cell */ }
      }
    } finally {
      runningAll = false;
    }
  }

  // ---- One-step start ------------------------------------------------------
  // Pressing the power button starts Python. The page's hidden
  // setup cell is then run by itself as soon as Python is ready, so starting
  // a page is one click.
  var SETUP_MARK = '# Sets up Python to run in your browser';
  var SETUP_WAIT = 5 * 60 * 1000; // give up if Python isn't ready by then
  var setupWanted = 0;            // when the power button was pressed
  var setupTimer = null;

  function setupCell() {
    var pres = document.querySelectorAll('.myst-jp-nb-block .myst-code pre');
    for (var i = 0; i < pres.length; i++) {
      // textContent, as innerText is empty while the cell's code is folded away
      var text = (pres[i].querySelector('code') || pres[i]).textContent;
      if (text.indexOf(SETUP_MARK) === 0) return pres[i];
    }
    return null;
  }

  function setupRunButton() {
    var pre = setupCell();
    return pre && runButtonFor(pre);
  }

  function runSetupWhenReady() {
    if (!setupCell()) return; // a page without a setup cell
    setupWanted = Date.now();
    if (setupTimer) return;
    setupTimer = setInterval(function () {
      var waited = Date.now() - setupWanted;
      if (waited > SETUP_WAIT) { clearInterval(setupTimer); setupTimer = null; return; }
      var button = setupRunButton();
      if (!button || button.disabled) return; // Python not ready yet, or busy
      // The button works a moment before the cells are connected to Python;
      // pressing it then does nothing (seen in Safari's engine).
      var cell = findCell(button);
      if (!cell || (typeof cell.attachSession === 'function' && !cell.session)) return;
      clearInterval(setupTimer);
      setupTimer = null;
      button.click();
    }, 300);
  }

  // ---- Restart --------------------------------------------------------------
  // The theme's "Reset notebook and restart kernel" restarts Python but leaves
  // the cells attached to the old kernel, so nothing runs until the page is
  // reloaded. So that button reloads the page instead, and a note left in
  // sessionStorage makes the reloaded page start Python by itself. Edited code
  // is already saved in the browser and is put back by student-accounts.js.
  var RESTART_KEY = 'comp115:restart';
  var SAVE_WAIT = 3000; // ms to let online saves finish before reloading
  var restarting = false;

  function restart() {
    if (restarting) return;
    restarting = true;
    try { sessionStorage.setItem(RESTART_KEY, location.pathname); } catch (e) { /* just reload */ }
    var saves = [];
    if (window.COMP115Accounts) saves.push(window.COMP115Accounts.save());
    if (window.COMP115Recorder) saves.push(window.COMP115Recorder.flush());
    Promise.race([
      Promise.allSettled(saves),
      new Promise(function (resolve) { setTimeout(resolve, SAVE_WAIT); })
    ]).then(function () { location.reload(); });
  }

  // After a restart's reload: start Python again.
  function startAfterRestart() {
    var page = null;
    try {
      page = sessionStorage.getItem(RESTART_KEY);
      sessionStorage.removeItem(RESTART_KEY);
    } catch (e) { /* storage blocked */ }
    if (page !== location.pathname) return;
    startPython();
  }

  // ---- Start banner ---------------------------------------------------------
  // The "Start Python" note and the setup cell under it are shaded as one block,
  // like a header at the top of the page, with a "Start Python" button in it.
  // That button presses the theme's own power button, which is then hidden
  // from the toolbar so there is only one place to start Python.
  var POWER_SELECTOR = 'button[aria-label="start compute environment"]';
  var startButton = null;
  var starting = false;

  function reactReady(el) {
    return Object.keys(el).some(function (k) { return k.indexOf('__reactFiber') === 0; });
  }

  // The theme's power button can be pressed before the theme has loaded what it
  // needs to start Python; it then hangs, disabled, until the page is reloaded.
  // It is ready once the theme's React context for Python holds a server.
  function powerReady(power) {
    var key = Object.keys(power).find(function (k) { return k.indexOf('__reactFiber') === 0; });
    if (!key) return false;
    var found = false;
    for (var fiber = power[key]; fiber; fiber = fiber.return) {
      var versions = [fiber, fiber.alternate]; // React keeps two; either may be current
      for (var i = 0; i < 2; i++) {
        var value = versions[i] && versions[i].memoizedProps && versions[i].memoizedProps.value;
        if (!value || typeof value.connect !== 'function' || !('server' in value)) continue;
        if (value.server) return true;
        found = true;
      }
    }
    // if a new theme version hides the context, settle for its scripts being loaded
    return !found && !!(window.thebeCore && window.thebeLite);
  }

  // Press the theme's power button as soon as it is ready.
  var START_WAIT = 60 * 1000; // give up if the theme isn't ready by then
  function startPython() {
    if (starting) return;
    starting = true;
    var page = location.pathname;
    var began = Date.now();
    var timer = setInterval(press, 200);
    press();
    function press() {
      var power = document.querySelector(POWER_SELECTOR);
      var giveUp = location.pathname !== page || Date.now() - began > START_WAIT;
      if (giveUp) starting = false;
      else if (!power || power.disabled || !powerReady(power)) return;
      clearInterval(timer);
      if (!giveUp) power.click();
      updateStart();
    }
    updateStart();
  }

  // The note's block: the child of the setup block's parent (or of one of its
  // ancestors) that holds the bold "Start Python" text (with or
  // without a power symbol). Only text above the setup cell counts, so a bold
  // "Start Python" later in the lesson is never taken for the note.
  function startParts() {
    var pre = setupCell();
    var cell = pre && pre.closest('.myst-jp-nb-block');
    if (!cell) return null;
    var strong = Array.prototype.find.call(document.querySelectorAll('strong'), function (el) {
      return /^\s*(\(?⏻\uFE0E?\)?\s*)?Start Python\s*$/.test(el.textContent) &&
        (el.compareDocumentPosition(cell) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    var note = null;
    if (strong) {
      for (var box = cell; box && box.parentElement; box = box.parentElement) {
        if (box.parentElement.contains(strong)) {
          for (note = strong; note.parentElement !== box.parentElement; note = note.parentElement) {}
          cell = box;
          break;
        }
      }
    }
    return { cell: cell, note: note, text: strong && strong.closest('p') };
  }

  function decorateStart() {
    if (startButton && document.contains(startButton)) return updateStart();
    var parts = startParts();
    if (!parts || !parts.note || !parts.text || !reactReady(parts.text)) return;
    document.documentElement.classList.add('c115-has-start');
    parts.note.classList.add('c115-start', 'c115-start-note');
    parts.cell.classList.add('c115-start', 'c115-start-cell');
    startButton = document.createElement('button');
    startButton.type = 'button';
    startButton.className = 'c115-power';
    startButton.addEventListener('click', startPython);
    parts.text.insertBefore(startButton, parts.text.firstChild);
    updateStart();
  }

  function setStartLabel(text, state) {
    if (startButton.dataset.state === state) return;
    startButton.dataset.state = state;
    startButton.textContent = text;
    startButton.disabled = state !== 'off';
  }

  function updateStart() {
    if (!startButton) return;
    var power = document.querySelector(POWER_SELECTOR);
    if (setupRunButton()) {
      starting = false;
      setStartLabel('✓ Python is running', 'on');
    } else if (power && (starting || power.disabled)) {
      setStartLabel('Starting Python…', 'starting');
    } else if (power) {
      setStartLabel('Start Python', 'off');
    } else {
      setStartLabel('Start Python', 'missing'); // the theme offers no Python here
    }
  }

  function startBannerStyle() {
    var css =
      // the theme's own power button (and its spinner): the banner has one
      'html.c115-has-start ' + POWER_SELECTOR + ',' +
      'html.c115-has-start .myst-jp-nb-toolbar-spinner { display: none !important; }\n' +
      // the title block's "Launch in external computing interface" (Binder etc.) and
      // "Edit This Page" buttons: not for students (edit_url: null in myst.yml also drops the edit link)
      'button[aria-label="Launch in external computing interface"], .myst-fm-launch-button,' +
      ' a[title="Edit This Page"], .myst-fm-edit-link { display: none !important; }\n' +
      '.c115-start { background: #eef4fb; border: 1px solid #c7d8ee; padding-left: 16px; padding-right: 16px;' +
      ' margin-left: 0; margin-right: 0; }\n' +
      '.c115-start-note { border-bottom: 0; border-radius: 12px 12px 0 0; padding-top: 14px; padding-bottom: 2px;' +
      ' margin-bottom: 0 !important; }\n' +
      '.c115-start-note p { margin: 0 0 8px; display: flow-root; }\n' +
      '.c115-start-cell { border-top: 0; border-radius: 0 0 12px 12px; padding-bottom: 12px;' +
      ' margin-top: 0 !important; margin-bottom: 28px !important; }\n' +
      'html.dark .c115-start { background: #1b2433; border-color: #33435c; }\n' +
      '.c115-power { float: right; display: inline-flex; align-items: center; gap: 6px; margin: 0 0 6px 16px;' +
      ' padding: 5px 14px; border: 0; border-radius: 999px; background: #2563eb; color: #fff;' +
      ' font: 600 15px/1.3 system-ui, -apple-system, "Segoe UI", sans-serif; cursor: pointer; vertical-align: middle; }\n' +
      '.c115-power:hover { background: #1d4ed8; }\n' +
      '.c115-power[data-state="starting"] { background: #64748b; cursor: progress; }\n' +
      '.c115-power[data-state="on"] { background: #15803d; cursor: default; }\n' +
      '.c115-power[data-state="missing"] { display: none; }\n';
    var style = document.createElement('style');
    style.id = 'comp115-start-style';
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }

  // Sync just before a cell's Run button acts.
  document.addEventListener('click', function (event) {
    var button = event.target.closest && event.target.closest('button');
    if (!button) return;
    var label = button.getAttribute('aria-label') || button.title || '';
    if (/^start compute/i.test(label)) {
      runSetupWhenReady();
    } else if (/restart/i.test(label)) {
      event.preventDefault();
      event.stopPropagation();
      restart();
    } else if (/^run all/i.test(label)) {
      event.preventDefault();
      event.stopPropagation();
      runAll();
    } else if (/run|execute/i.test(label)) {
      syncAll();
      if (button.matches(RUN_SELECTOR)) announceRun(button);
    }
  }, true);

  setUpHighlighting();
  startBannerStyle();
  startAfterRestart();
  setInterval(decorateStart, 400); // also follows the start button's state
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', scan);
  scan();
})();
