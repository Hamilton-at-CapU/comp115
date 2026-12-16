---
kernelspec:
  name: python3
  display_name: Python 3
  language: python
site:
  hide_title_block: true
---

**Start here:** press the power button ⏻ at the top of the page. That starts Python in your browser and runs the setup cell below. Wait until it says *Python is ready.* (If nothing happens, run the cell below with ▶.)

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

# Welcome to COMP 115

+++

## A Very Important Acknowledgement

This course based on [Think Python: 3rd Edition](https://allendowney.github.io/ThinkPython/index.html), by [Allen B. Downey](https://allendowney.com).  Allen Downey has generously provided the code under the [MIT License](https://mit-license.org/) and the text under the [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-nc-sa/4.0/).  This generosity allows educators to customize high quality learning material for a specific course and allows students to learn with reduced financial burden.  Please consider supporting Allen directly by [buying Allen a coffee](buymeacoffee.com/allendowney).  This helps keep great learning material affordable for students like you.

+++

## Who Is This Course For?

This course is for people who have never programmed before.  Python is both one of the best programming languages for beginners and has been ranked the most popular coding language by the [TIOBE Index](https://www.tiobe.com/tiobe-index/) since 2022.   

Learning to program now is probably easier than ever.  With virtual assistants like ChatGPT and Gemini, you have help at your fingertips whenever you need it.  However, just like relying on a boat to keep you afloat will not help you learn to swim, relying on virtual assistants to write code for you will not help you learn to code.  Throughout this course, you'll learn ways to use these tools to accelerate your learning, but this will require diligence on your part to ensure you are not becoming overly reliant.

One of the challenges of learning to program is that you have to learn *two* languages: one is the programming language itself; the other is the vocabulary we use to talk about programs.
If you learn only the programming language, you are likely to have problems when you need to interpret an error message, read documentation, talk to another person, or use virtual assistants.   There is a glossary at the end of each lesson that reviews the terms that were introduced to help you learn the vocabulary to talk about programs.

The lessons in this course are concise.  The less time it takes to read the lessons, the more time you will have for programming.  Use it.  You can't learn to program just by reading a book, watching a video, or letting a virtual assistant do it for you -- you have to practice.  If you read carefully and work on exercises consistently, you will make progress.  But take note -- learning to program is not easy, and even for experienced programmers it can be frustrating.   


Learning to program means learning a new way to think.  So in addition to learning Python, this course will help you think like a computer scientist. This way of thinking combines some of the best features of mathematics, engineering, and natural science. Like mathematicians, computer scientists use formal languages to denote ideas -- specifically computations. Like engineers, they design things, assembling components into systems and evaluating trade-offs among alternatives. Like scientists, they observe the behavior of complex systems, form hypotheses, and test predictions.

+++

## Getting started

For most programming languages, including Python, there are many tools you can use to write and run programs. These tools are called **integrated development environments (IDEs)**.  In general, there are two kinds of IDEs:

* *Code Editors* work with files that contain code. They provide tools for editing and running these files.  [Thonny](thonny.org), [PyCharm](www.jetbrains.com/pycharm/), and [VSCode](code.visualstudio.com/) are examples of code editor IDEs.

* *Notebook Editors*, work with documents that contains code and text.  You can read a notebook like a book, but you can also run the code, modify it, and develop new programs.  The [Jupyter Notebook](https://jupyter.org/) is the most common notebook format for Python.  

For beginners, the notebook development environment is typically easier to get started.  While it is possible to run notebooks on your own computer it is typically easier to run the notebooks in [Colab](https://colab.research.google.com/).  Colab is a Jupyter environment that runs in a web browser, so you don't have to install anything. Colab is operated by Google and is free to use, but does require a Google account.  You may use your personal Google account (if you have one), or set one up specifically for this course.

If you are reading this notebook on Colab, you should see an orange logo in the upper left that looks like the letters `CO`.  If you are not running this notebook in Colab, you should see an `Open in Colab` button at the top of the page.

+++

## Using a Notebook to Write Code and Text

A Jupyter notebook is made up of cells, where each cell contains either text or code.
This cell contains text.  The following cell contains code.

```{code-cell}
print('Hello World')
```

Click on the previous cell to select it.
You should see a button on the left with a triangle inside a circle, which is the icon for "Play".
If you press this button, Jupyter runs the code in the cell and displays the result.

When you run code in a notebook for the first time, it might take a few seconds to start.
And if it's a notebook you didn't write, you might get a warning message.
If you are running a notebook from a source you trust, which I hope includes me, you can press "Run Anyway".

Instead of clicking the "Play" button, you can also run the code in a cell by holding down `Shift` and pressing `Enter`.

If you are running this notebook on Colab, you should see buttons in the top left that say "+ Code" and "+ Text".  The first one adds a code cell and the second adds a text cell.
If you want to try them out, select this cell by clicking on it, then press the "+ Text" button.  A new cell should appear below this one.

+++

Add some text to the cell you just created.  You can use the buttons to format it, or you can mark up the text using [Markdown](https://www.markdownguide.org/basic-syntax/).
When you are done, hold down `Shift` and press `Enter`, which will format the text you just typed and then move to the next cell.

+++

At any time Jupyter is in one of two modes:

* In **command mode**, you can perform operations that affect cells, like adding and removing entire cells.

* In **edit mode**, you can edit the contents of a cell.

With text cells, it is obvious which mode you are in.  In edit mode, the cell is split vertically, with the text you are editing on the left and the formatted text on the right. And you'll see text editing tools across the top.  In command mode, you see only the formatted text.

With code cells, the difference is more subtle, but if there's a cursor in the cell, you are in edit mode.

To go from edit mode to command mode, press `ESC`.
To go from command mode to edit mode, press `Enter`.

+++

When you are done working on a notebook, you can close the window, but any changes you made will disappear.
If you make any changes you want to keep, open the File menu in the upper left.
You'll see several ways you can save the notebook.

* If you have a Google account, you can save the notebook in your Google Drive.  This will provide easy access to your notebooks from your Google Drive and allow you to create sharable links to your notebooks.

* If you have a [GitHub](https://github.com/) account, you can save it on GitHub.  GitHub is a popular code repository platform.  We will not use GitHub in this course, but if you plan to continue in computer programming after this course, it would be a good investment of your time to learn to use GitHub.

* Or if you want to save the notebook on your computer, select "Download" and then "Download .ipynb" The suffix ".ipynb" indicates that it is a notebook file, as opposed to ".py", which indicates a file that contains Python code only.

+++

## Code for *Think Python*

At the beginning of each notebook, you'll see a cell with code like this:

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

download('https://raw.githubusercontent.com/Hamilton-at-CapU/comp115/main/modules/thinkpython.py')

import thinkpython
```

You don't need to know how this code works, but when you get to the end of the book, most of it will make sense. As you might guess, it downloads a file -- specifically, it downloads `thinkpython.py`, which contains Python code provided specifically for this book. The last line "imports" this code, which means we can use the code in the notebook.

In other chapters, you will see code that downloads `diagram.py`, which is used to generate the diagrams in the book, and `jupyturtle.py`, which is used in several chapters to create turtle graphics.

In some places you will see a cell like this that begins with `%%expect`.

```{code-cell}
%%expect SyntaxError

abs 42
```

`%%expect` is not part of Python -- it is a Jupyter "magic command" that indicates that we expect the cell to product an error. When you see this command, it means that the error is deliberate, usually intended to warn you about a common pitfall.  A sidenote, you may notice an alarming number of appearances of the number 42.  I assure you, this is simply a string of pretty meaningless coincidences.

+++

## Now You Try It


*   Create a Markdown (text) block below and write something in it.
*   Create a code block below and write a Python commend that will print your name.
*   Save this file (wherever you want), close it, then re-open it.

+++

### Credits

[Think Python: 3rd Edition](https://allendowney.github.io/ThinkPython/index.html)

Copyright 2024 [Allen B. Downey](https://allendowney.com) with modifications by Andrew Hamilton (2026).

Code license: [MIT License](https://mit-license.org/)

Text license: [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-nc-sa/4.0/)
