/*
 * Make the code cells of the COMP 115 site editable.
 *
 * The MyST book theme shows code cells read-only, even when Python is running
 * in the page. This script makes every code block editable and, just before a
 * cell runs, copies the edited text into the cell that the theme executes.
 *
 * It is added to every page by the build (see .github/workflows/deploy-book.yml).
 * Shift+Enter in a cell runs it.
 */
(function () {
  'use strict';

  var RUN_SELECTOR = 'button[aria-label="Run cell"]';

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
        try { await cell.execute(); } catch (e) { /* keep going, like running each cell */ }
      }
    } finally {
      runningAll = false;
    }
  }

  // Sync just before a cell's Run button acts.
  document.addEventListener('click', function (event) {
    var button = event.target.closest && event.target.closest('button');
    if (!button) return;
    var label = button.getAttribute('aria-label') || button.title || '';
    if (/^run all/i.test(label)) {
      event.preventDefault();
      event.stopPropagation();
      runAll();
    } else if (/run|execute/i.test(label)) {
      syncAll();
    }
  }, true);

  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', scan);
  scan();
})();
