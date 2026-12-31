---
kernelspec:
  name: python3
  display_name: Python 3
  language: python
site:
  hide_title_block: true
---

Press **Start Python** to start Python in your browser and run the setup code for this lab. Wait until it says *Lab is ready.*

```{code-cell}
:tags: [hide-input]

# Sets up Python to run in your browser. It does nothing in Colab or Jupyter.
import sys
if sys.platform == 'emscripten':
    # input() shows an answer box under the cell and waits for it
    from pyodide.http import open_url
    try:
        exec(open_url('site_input.py').read(), {'shell': get_ipython()})
    except Exception:
        print('input() will not work on this page.')

    # cut off very long output, which would freeze the page
    class LimitedOutput:
        def __init__(self, stream, limit=20000):
            self.stream, self.limit, self.used = stream, limit, 0
        def write(self, text):
            if self.used < self.limit:
                self.stream.write(text[:self.limit - self.used])
                if self.used + len(text) >= self.limit:
                    self.stream.write('\n... (output cut off: too long to show here)\n')
            self.used += len(text)
            return len(text)
        def __getattr__(self, name):
            return getattr(self.stream, name)

    def limit_output(*args):
        for name in ['stdout', 'stderr']:
            stream = getattr(sys, name)
            if isinstance(stream, LimitedOutput):
                stream = stream.stream
            setattr(sys, name, LimitedOutput(stream))
    get_ipython().events.register('pre_run_cell', limit_output)
    print('Lab is ready.')
```

# Lab: Trip Planner

+++

You want to make an app that helps people plan their trips.  Write a program that asks the user how far they will be travelling (in km) and how fast they will be driving (in km/h), then prints out how long it will take them in hours, minutes, and seconds.

Example:

```
How far are you travelling (in km)? 100
How fast will you be driving (in km/h)? 40
The trip will take you 2 hours, 30 minutes, and 0 seconds.
```

```{code-cell}

```
