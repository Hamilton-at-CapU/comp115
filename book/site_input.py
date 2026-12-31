"""input() for the course website.

The setup cell of every page runs this file in the browser's Python (see
SETUP_CODE in workflow/notebooks_to_myst.py). It is not used in Colab.

Python runs in a web worker, which can't show anything on the page or stop to
wait for the page. So input() here:

  1. sends the prompt to the page, where input-box.js shows an answer box under
     the cell, and
  2. asks for the address ANSWERS with a synchronous request, which does make
     Python stop. No such file exists: the site's service worker
     (input-service-worker.js) replies once the student has answered.

`shell` is the IPython shell, given by the setup cell.
"""

import builtins
import json
import time
import uuid

import js
from pyodide.ffi import JsException

ANSWERS = 'comp115-input'  # next to the worker's own script, at the site's root
TRIES = 12                 # failed requests in a row before giving up
NO_ANSWERS = ("input() can't wait for typing in this browser window. Reload the page "
              "and start Python again. If that doesn't help, try another browser, "
              "or a window that isn't private.")

running = ''  # the code of the cell being run


def tell_page(**message):
    js.postMessage(js.JSON.parse(json.dumps({'comp115': message})))


def request(key):
    """One request for the answer: a dict, or None if it failed."""
    try:
        xhr = js.XMLHttpRequest.new()
        xhr.open('GET', f'{ANSWERS}?key={key}', False)
        xhr.send()
        if xhr.status == 200:
            return json.loads(xhr.responseText)
    except (JsException, ValueError):
        pass
    return None


def wait_for_answer(key):
    failures = 0
    while True:
        reply = request(key)
        if reply is None:
            # the service worker may only be restarting or updating
            failures += 1
            if failures >= TRIES:
                raise RuntimeError(NO_ANSWERS)
            time.sleep(0.5)
        elif reply.get('wait'):
            failures = 0
        else:
            return reply


def site_input(prompt='', /):
    prompt = str(prompt)
    key = uuid.uuid4().hex
    tell_page(type='ask', key=key, prompt=prompt, code=running)
    try:
        reply = wait_for_answer(key)
    finally:
        tell_page(type='answered', key=key)
    if reply.get('stop'):
        print(prompt)
        raise KeyboardInterrupt('stopped while waiting for input')
    # leave the prompt and the answer in the output, as a terminal would
    print(prompt + reply['value'])
    return reply['value']


def before_cell(info):
    global running
    running = info.raw_cell or ''
    # the browser's Python puts its own input() back before every cell
    builtins.input = site_input


def after_cell(result):
    tell_page(type='ran', code=result.info.raw_cell or '')


def install():
    # running the setup cell again replaces the earlier copy
    for name, function in getattr(shell, 'comp115_input', []):
        shell.events.unregister(name, function)
    shell.comp115_input = [('pre_run_cell', before_cell), ('post_run_cell', after_cell)]
    for name, function in shell.comp115_input:
        shell.events.register(name, function)


install()
