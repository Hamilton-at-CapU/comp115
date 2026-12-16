---
kernelspec:
  name: python3
  display_name: Python 3
  language: python
site:
  hide_title_block: true
---

+++

# Welcome to COMP 115

This site has the lessons and labs for the COMP 115 course at Capilano University.

+++

## Who Is This Course For?

This course is for people who have never programmed before.  Python is both one of the best programming languages for beginners and has been ranked the most popular coding language by the [TIOBE Index](https://www.tiobe.com/tiobe-index/) since 2022.   

Learning to program now is probably easier than ever.  With AI assistants like Claude, ChatGPT and Gemini, you have help at your fingertips whenever you need it.  However, just like relying on a boat to keep you afloat will not help you learn to swim, relying on AI assistants to write code for you will not help you learn to code.  Throughout this course, you'll learn ways to use these tools to accelerate your learning, but this will require diligence on your part to ensure you are not becoming overly reliant.

One of the challenges of learning to program is that you have to learn *two* languages: one is the programming language itself; the other is the vocabulary we use to talk about programs.
If you learn only the programming language, you are likely to have problems when you need to interpret an error message, read documentation, talk to another person, or use AI assistants.   There is a glossary at the end of each lesson that reviews the terms that were introduced to help you learn the vocabulary to talk about programs.

The lessons in this course are concise.  The less time it takes to read the lessons, the more time you will have for programming.  Use it.  You can't learn to program just by reading a book, watching a video, or letting a AI assistant do it for you -- you have to practice.  If you read carefully and work on exercises consistently, you will make progress.  But take note -- learning to program is not easy, and even for experienced programmers it can be frustrating.   

Learning to program means learning a new way to think.  So in addition to learning Python, this course will help you think like a computer scientist. This way of thinking combines some of the best features of mathematics, engineering, and natural science. Like mathematicians, computer scientists use formal languages to denote ideas -- specifically computations. Like engineers, they design things, assembling components into systems and evaluating trade-offs among alternatives. Like scientists, they observe the behavior of complex systems, form hypotheses, and test predictions.

+++

## Writing Python Programs

There are many tools you can use to write and run computer programs. These tools are called **integrated development environments (IDEs)**.  In general, there are two kinds of IDEs:

* *Code Editors* work with files that contain code. They provide tools for editing and running these files.  [Thonny](https://thonny.org), [PyCharm](https://www.jetbrains.com/pycharm/), and [VSCode](https://code.visualstudio.com/) are examples of IDEs that work with Python.

* *Notebook Editors* work with documents that contain code and text.  You can read a notebook like a book, but you can also run the code, modify it, and develop new programs.  The [Jupyter Notebook](https://jupyter.org/) is the most common notebook format for Python.  [Google Colaboratory](https://colab.research.google.com/) is a popular web-based notebook editor.

For beginners, a notebook is typically the easier way to get started, so the lessons and labs on this website work like notebooks.  You read the text, then you can run and change the code right on the page.

+++

## Running Code on this Site

Every lesson and lab is a page you can read **and** run. The Python runs right in your web browser, so there is nothing to install.  At the top of each lesson and lab you will see this box:

Press **Start Python** to start Python in your browser and run the setup code for this lesson. Wait until it says *Lesson is ready.*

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
    print('Lesson is ready.')
```




This starts Python and then runs the page's setup code for you. Wait until it says *Lesson is ready.* (or *Lab is ready.*), it will likely take a few seconds.  You will need to do this each time you visit a new page.

To run the code in a cell, press the **▶ Run** button, or **Run all** to run the whole page. You can edit any cell, including the empty cells left for exercises, and run it again.  Try running the cell below.  Now change it to say something other than 'Hello World' and run it again.  Don't worry about breaking anything.  If something goes wrong, Python shows an error message, and you can fix the code and try again.  You can also run a cell by clicking in it, then holding down `Shift` and pressing `Enter`.

```{code-cell}
print('Hello World')
```

Run the cells in order, from top to bottom, because later cells use what earlier cells define.

If you are signed in, your edits are saved in your browser as you type. To pick up where you left off on any computer, press **Sign in to save your work** at the bottom right of the page.

Pasting is turned off in code cells, so you will need to type your code.  Typing it yourself is good practice: you will notice details, like quotation marks and parentheses, that are easy to miss when you only read.

+++

When Python is running, there is also a row of buttons at the upper right of the page:

* **Run all cells** (the triangle) runs every cell on the page, from top to bottom.

* **Reset notebook and restart kernel** (the curved arrow) reloads the page and starts Python again from the beginning.  Your edited code is kept, but you need to run the cells again.  Use it if your code gets stuck or your results stop making sense.  The **kernel** is the program that runs your Python code.

* **Clear all cells** (the minus sign) removes the results from the page.

Python starts fresh each time you open or reload a page.  Your edited code is still there, but you need to press **Start Python** and run the cells again to see the results.

In some places you will see a cell like this that begins with `%%expect`.

```{code-cell}
%%expect SyntaxError

abs 42
```

`%%expect` is not part of Python -- it is a Jupyter "magic command" that indicates that we expect the cell to product an error. When you see this command, it means that the error is deliberate, usually intended to warn you about a common pitfall.  A sidenote, you may notice an alarming number of appearances of the number 42.  I assure you, this is simply a string of pretty meaningless coincidences.

+++

## And Finally, A Very Important Acknowledgement

The course content is based on [Think Python: 3rd Edition](https://allendowney.github.io/ThinkPython/index.html), by [Allen B. Downey](https://allendowney.com).  Allen Downey has generously provided the content under the [MIT License](https://mit-license.org/) and the text under the [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-nc-sa/4.0/).  This generosity allows educators to customize high quality learning material for a specific course and allows students to learn with reduced financial burden.  Please consider supporting Allen directly by [buying Allen a coffee](buymeacoffee.com/allendowney).  This helps keep great learning material affordable for students like you.

+++

### Credits

[Think Python: 3rd Edition](https://allendowney.github.io/ThinkPython/index.html)

Copyright 2024 [Allen B. Downey](https://allendowney.com) with modifications by Andrew Hamilton (2026), released under the same licences.

Code license: [MIT License](https://mit-license.org/)

Text license: [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-nc-sa/4.0/)
