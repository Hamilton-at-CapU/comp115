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

# Lab: Depreciation

+++

List all the authors of your lab (your group members) and your sources of assistance (for example, Runestone, ChatGPT, etc.)

* Author(s):


* Sources of Assistance:

+++

A company's fixed assets, such as a vehicle, decline in value over time and this change is called depreciation. One way to account for this in the company books is called declining balance depreciation. Each year the value of an asset depreciates by a fixed percentage.
For example, assume that a piece of equipment is purchased for $\$$ 10,000, and it depreciates at 10% per year.  The first year depreciation of the item is: $\$$10,000 * 0.10 = $\$$1000. The item is now valued at $\$$9000. The second year depreciation of the item is: $\$$9,000 * 0.10=$\$$900. The item is now valued at \$8,100.

+++

Write a function named `value_next_year` that takes the current value of an item (in \$) and the depreciation rate (in decimal form) as input and computes the depreciated value after one year.

```{code-cell}

```

Write a function named `future_value` that uses the `value_next_year` function to calculate the value of an item after `n_years`.  Input parameters should be the current value of the item (in \$), depreciation rate (in decimal form), and number of years.

```{code-cell}

```

Write a **recursive** function named `years_to_full_depreciation` that returns the number of years (integer) until a asset has a value less than $1 (ie. it is 'fully depreciated').  The function must use the `value_next_year` function and must be recursive.  Input parameters should be the current value of the item (in \$), and depreciation rate (in decimal form).

```{code-cell}

```

Write a `main` function that asks the user for the current value of an item, the depreciation rate, and some number of years then prints out the value of the item after the provided number of years.  The output must be in the following format:\
`The value in 10 years will be $348.68`\
`The asset will be fully depreciated in 66 years.`\
This output example is for a \$1000 item with depreciation rate of 0.1 over 10 years.

```{code-cell}

```

This is the end of the Lab.

DO NOT MODIFY THE CODE BELOW.

```{code-cell}
# These are the assert statements that I will use to test
# your functions.
# You may run this block to test your functions, but
# DO NOT MODIFY THE CODE IN THIS BLOCK

assert( round(value_next_year(0,0), 2) ) == 0.00
assert( round(value_next_year(100,0), 2) ) == 100.00
assert( round(value_next_year(100,1), 2) ) == 0.00
assert( round(value_next_year(1000,0.1), 2) ) == 900.00

assert( round(future_value(0,0,0), 2) ) == 0.00
assert( round(future_value(100,0,0), 2) ) == 100.00
assert( round(future_value(100,1,1), 2) ) == 0.00
assert( round(future_value(1000,0.1,5), 2) ) == 590.49

assert(years_to_full_depreciation(1000, 0.1)) == 66
assert(years_to_full_depreciation(100, 0.5)) == 7
assert(years_to_full_depreciation(10, 0.9)) == 1
assert(years_to_full_depreciation(0.5, 0.1)) == 0
```
