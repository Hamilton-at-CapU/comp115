/*
 * The answer box for input() on the COMP 115 site.
 *
 * When a student's code calls input(), Python (site_input.py) stops and sends
 * the prompt here. This shows a box under the cell; Enter sends the answer to
 * the service worker (input-service-worker.js), which hands it to Python.
 * "Stop" ends the cell with a KeyboardInterrupt, as Jupyter's stop button does.
 *
 * Python sends messages from its web worker, which the theme creates. So this
 * wraps window.Worker to listen to every worker the page makes; that also means
 * a page only ever hears from its own Python, not from other tabs.
 *
 * editable-cells.js says which cell is run ("comp115:run" events). If that is
 * missing, or the cell can't be found, the box goes at the bottom of the window:
 * a cell is only ever stopped by the student, or by leaving its page.
 */
(function () {
  'use strict';

  var RESEND = 1000; // ms before sending an answer again, until Python has it

  var runs = [];     // {pre, code} of the cells run, oldest (now running) first
  var asking = null; // {key, code, page, block, box, timer} while Python waits

  // ---- Listening to Python --------------------------------------------------

  if (window.Worker) {
    window.Worker = new Proxy(window.Worker, {
      construct: function (Target, args) {
        var worker = new Target(...args);
        worker.addEventListener('message', function (event) {
          var m = event.data && event.data.comp115;
          if (!m) return;
          if (m.type === 'ask') ask(m);
          else if (m.type === 'answered') answered(m.key);
          else if (m.type === 'ran') ran(m.code);
        });
        return worker;
      }
    });
  }

  // ---- Which cell is asking -------------------------------------------------
  // Python runs cells in the order they were started, so it is the oldest one
  // that has the code Python says it is running. (The code can differ: a cell
  // magic such as %%expect runs the rest of its cell as a cell of its own.)

  function sameCode(a, b) { return a.trim() === b.trim(); }

  document.addEventListener('comp115:run', function (event) {
    runs.push({ pre: event.detail.pre, code: event.detail.code, page: currentPage() });
  });

  function currentPage() { return location.pathname.replace(/\.html$/, '').replace(/\/+$/, ''); }

  // The block to put the box in, or null if the cell isn't found.
  function findBlock(run, code) {
    var pre = run && run.pre.isConnected ? run.pre : null;
    if (!pre) {
      var squash = function (text) { return text.replace(/\s+/g, ''); };
      var wanted = squash(code);
      pre = wanted && Array.prototype.find.call(
        document.querySelectorAll('.myst-jp-nb-block .myst-code pre'), function (p) {
          return squash((p.querySelector('code') || p).textContent).slice(-wanted.length) === wanted;
        });
    }
    return pre ? pre.closest('.myst-jp-nb-block') : null;
  }

  function findRun(code) {
    return runs.findIndex(function (run) { return sameCode(run.code, code); });
  }

  function ran(code) {
    var i = findRun(code);
    if (i >= 0) runs.splice(0, i + 1);
  }

  // ---- The box --------------------------------------------------------------

  function el(tag, attrs) {
    var node = document.createElement(tag);
    Object.keys(attrs).forEach(function (k) {
      if (k === 'text') node.textContent = attrs[k]; else node.setAttribute(k, attrs[k]);
    });
    return node;
  }

  function ask(m) {
    var run = runs[Math.max(0, findRun(m.code))];
    asking = { key: m.key, code: m.code, page: run ? run.page : currentPage(), block: null, box: null, timer: null };
    if (asking.page !== currentPage()) return reply({ stop: true }); // the student has left the page
    asking.block = findBlock(run, m.code);
    asking.box = makeBox(m.prompt);
    placeBox();
    var input = asking.box.querySelector('input');
    input.focus({ preventScroll: true });
    asking.box.scrollIntoView({ block: 'nearest' });
  }

  function placeBox() {
    asking.box.classList.toggle('c115-input-float', !asking.block);
    (asking.block || document.body).appendChild(asking.box);
  }

  function makeBox(prompt) {
    var form = el('form', { 'class': 'c115-input', autocomplete: 'off' });
    var label = el('label', {});
    label.appendChild(el('span', { 'class': 'c115-input-prompt',
      text: prompt.trim() ? prompt : 'Your program is waiting for you to type something:' }));
    label.appendChild(el('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off',
      autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'enter' }));
    form.appendChild(label);
    form.appendChild(el('button', { type: 'submit', text: 'Enter' }));
    var stop = el('button', { type: 'button', 'class': 'c115-input-stop', text: 'Stop',
      title: 'Stop this cell without answering' });
    form.appendChild(stop);
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      reply({ value: form.querySelector('input').value });
    });
    stop.addEventListener('click', function () { reply({ stop: true }); });
    return form;
  }

  // Send the reply until Python says it has it: the browser may shut down and
  // restart the service worker, which then forgets what it was sent.
  function reply(answer) {
    if (!asking || asking.timer) return;
    var key = asking.key;
    if (asking.box) asking.box.remove();
    function send() {
      navigator.serviceWorker.ready.then(function (registration) {
        registration.active.postMessage({ comp115Answer: { key: key, reply: answer } });
      });
    }
    if (!navigator.serviceWorker) return; // site_input.py gives an error message
    asking.timer = setInterval(send, RESEND);
    send();
  }

  function answered(key) {
    if (!asking || asking.key !== key) return;
    clearInterval(asking.timer);
    if (asking.box) asking.box.remove();
    asking = null;
  }

  // The site changes pages without reloading. Python would wait forever for an
  // answer to a box that is gone, so stop the cell.
  setInterval(function () {
    if (!asking || asking.timer || !asking.box) return;
    if (currentPage() !== asking.page) return reply({ stop: true });
    if (asking.box.isConnected) return;
    // the theme has redrawn the cell
    asking.block = findBlock(null, asking.code);
    placeBox();
  }, 500);

  var style = document.createElement('style');
  style.textContent =
    '.c115-input { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 8px; margin: 8px 0 4px;' +
    ' padding: 10px 12px; border: 1px solid #c7d8ee; border-left: 4px solid #2563eb; border-radius: 8px;' +
    ' background: #eef4fb; font: 15px/1.4 system-ui, -apple-system, "Segoe UI", sans-serif; }\n' +
    '.c115-input-float { position: fixed; left: 16px; right: 16px; bottom: 16px; max-width: 640px; margin: 0 auto;' +
    ' z-index: 1001; box-shadow: 0 6px 24px rgba(0,0,0,.25); }\n' +
    '.c115-input label { flex: 1 1 240px; min-width: 0; }\n' +
    '.c115-input-prompt { display: block; margin-bottom: 4px; white-space: pre-wrap; overflow-wrap: anywhere;' +
    ' font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 14px; }\n' +
    // 16px, or iPhones zoom in on the box
    '.c115-input input { display: block; width: 100%; box-sizing: border-box; padding: 6px 9px;' +
    ' border: 1px solid #94a3b8; border-radius: 6px; background: #fff; color: #111827;' +
    ' font: 16px/1.4 ui-monospace, Menlo, Consolas, monospace; }\n' +
    '.c115-input button { padding: 7px 14px; border: 1px solid #2563eb; border-radius: 6px; background: #2563eb;' +
    ' color: #fff; font: inherit; font-weight: 600; cursor: pointer; }\n' +
    '.c115-input .c115-input-stop { background: transparent; border-color: #94a3b8; color: inherit; }\n' +
    'html.dark .c115-input { background: #1b2433; border-color: #33435c; border-left-color: #3b82f6; }\n' +
    'html.dark .c115-input input { background: #111827; color: #e5e7eb; border-color: #4b5563; }\n';
  (document.head || document.documentElement).appendChild(style);
})();
