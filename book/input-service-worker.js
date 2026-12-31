/*
 * Lets input() wait for an answer on the COMP 115 site.
 *
 * workflow/add_site_scripts.py puts this at the top of the built
 * service-worker.js, the JupyterLite service worker that the theme already
 * installs for the whole site. (A site address can have only one.)
 *
 * site_input.py asks for "comp115-input?key=..." and stops until it gets a
 * reply. input-box.js posts the student's answer here, and this passes it on.
 * A request is answered with {"wait": true} every few seconds, and Python asks
 * again, because browsers shut down service workers that take too long.
 */
(function () {
  'use strict';

  var HOLD = 10000;  // ms to hold a request before replying "wait"
  var KEEP = 60000;  // ms to keep an answer that arrives between two requests
  var waiting = new Map(); // key -> function that sends the reply
  var answers = new Map(); // key -> an answer nobody has asked for yet

  self.addEventListener('message', function (event) {
    var m = event.data && event.data.comp115Answer;
    if (!m) return;
    var send = waiting.get(m.key);
    if (send) send(m.reply);
    else {
      answers.set(m.key, m.reply);
      setTimeout(function () { answers.delete(m.key); }, KEEP);
    }
  });

  self.addEventListener('fetch', function (event) {
    var url = new URL(event.request.url);
    if (url.origin !== location.origin || !/\/comp115-input$/.test(url.pathname)) return;
    event.stopImmediatePropagation(); // JupyterLite's own handler must not see it
    var key = url.searchParams.get('key');
    event.respondWith(new Promise(function (resolve) {
      var timer = null;
      function send(reply) {
        clearTimeout(timer);
        if (waiting.get(key) === send) waiting.delete(key);
        resolve(new Response(JSON.stringify(reply), {
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
        }));
      }
      if (answers.has(key)) {
        var reply = answers.get(key);
        answers.delete(key);
        return send(reply);
      }
      waiting.set(key, send);
      timer = setTimeout(function () { send({ wait: true }); }, HOLD);
    }));
  });
})();
