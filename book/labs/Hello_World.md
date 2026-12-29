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
    print('Lab is ready.')
```

# Lab: Hello World

+++

List all the authors of your lab (your group members) and your sources of assistance (for example, Andrew Hamilton gave some advice, Think Python used for basic syntax, www.w3schools.com used to explain variables, Genini to help fix a bug)

### Author(s):
*   

### Sources of Assistance:
*   

+++

## Exercise

Write a program that simply prints `Hello <your name>!`, where `<your name>` is your actual name.  

Example output:

```
Hello Andrew!
```

```{code-cell}

```

### How to Submit Your Work:

1. Click **Sign in to save your work** at the bottom right of this page, and sign in (or create an account).  Your code is then saved as you type.

2. When you are finished, run your code one last time so that its output is submitted with it, then click **Submit lab** at the bottom right.  Fill in the author(s) and your sources of assistance, and click **Submit**.

3. Click **Copy link**, and paste the link into the assignment on Moodle (eLearn).  I will open your work from that link.

4. The link opens a copy of your lab as it was when you submitted it.  If you change your code afterwards, submit again and paste the new link into Moodle.

+++

## Bonus Challenge

Write a program that asks you for your name, then tells you `Hello <your name>`.  This lab is not being graded, so I'm not really sure what the bonus is...

```{code-cell}

```
