---
kernelspec:
  name: python3
  display_name: Python 3
  language: python
site:
  hide_title_block: true
---

**Start here:** press **Start Python** (⏻). It starts Python in your browser and runs the setup code below. Wait until it says *Python is ready.* (If nothing happens, run the cell below with ▶.)

```{code-cell}
:tags: [hide-input]

# Sets up Python to run in your browser. It does nothing in Colab or Jupyter.
import sys
if sys.platform == 'emscripten':
    import builtins

    # input() can't pause the browser to wait for typing
    def input(prompt=''):
        print(prompt, end='')
        raise RuntimeError("input() can't wait for typing on the course website. "
                           "Open this page in Colab to try it, or use a value instead, "
                           "for example: name = 'Arthur'")
    builtins.input = input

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
    print('Python is ready.')
```

# Lab: Turtle Polygons

+++

List all the authors of your lab (your group members) and your sources of assistance (for example, Runestone, ChatGPT, etc.)

* Author(s):


* Sources of Assistance:

+++

Write a program that draws a regular (all sides are equal length) polygon with `n` sides and height `h`. The program should include generalized functions that encapsulate the various parts of the problem.  Here is the math of the problem to help you.  The side length, $s$ of an $n$ sided polynomial (for $n>4$) with height, $h$ is

> $ s = \frac{h}{\tan \theta }$

where $\theta$ is:

> $ \theta = \left( \frac{1}{2}-\frac{1}{n} \right) \pi $

The above is only strictly true for polygons with an even number of sides, but is approximately true for polygons with an odd number of sides.

+++

## Before you begin

+++

This lab requires some math functions that Python makes available in a module named `math`.  Run the code below to `import` the math module and see how some functions in the math module are used.  A full list of the functions available in the math module are available in the [official Python documentation](https://docs.python.org/3/library/math.html).

```{code-cell}
# import the math module
import math

# some math module examples
print('pi is equal to',math.pi)
print('the tangent of 90 degrees (pi/4 radians) is',math.tan(math.pi/4))
```

The lab also requires the jupyturtle module that we used in the lesson.  Run the code below to download and import the jupyturtle module.

```{code-cell}
from os.path import basename, exists

def download(url):
    filename = basename(url)
    if not exists(filename):
        try:
            # in the browser (course website)
            from pyodide.http import open_url
            with open(filename, 'w') as f:
                f.write(open_url(url).read())
            import importlib
            importlib.invalidate_caches()
        except ImportError:
            # in Colab or Jupyter
            from urllib.request import urlretrieve
            urlretrieve(url, filename)
        print("Downloaded " + filename)
    return filename

download('https://raw.githubusercontent.com/Hamilton-at-CapU/comp115/main/modules/jupyturtle.py')

from jupyturtle import make_turtle, forward, left, right
```

Now you should be able to create a turtle object like you have done in the lesson.  Here is an example that draws a square.

```{code-cell}
# make the turtle (this is from jupyturtle)
make_turtle()

# draw the square
for i in range(4):
    forward(60)
    left(90)
```

Write the function definitions here.  Don't forget the docstrings.

```{code-cell}

```

Write some code to collect number of sides and height from the user here.

```{code-cell}

```

Call the function(s) to draw a polygon here.

```{code-cell}

```
