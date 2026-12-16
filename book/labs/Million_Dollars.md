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

# Lab: Million Dollars 

+++

List all the authors of your lab (your group members) and your sources of assistance (for example, Runestone, ChatGPT, etc.)

* Author(s):


* Sources of Assistance:

+++

*[If I had a million dollars...](https://www.youtube.com/watch?v=aynCgnbbgbM)*.  In this lab you will calculate what fraction of your salary each month you would need to save in order to have $1,000,000 by the time you retire.  The user will be asked for their current annual salary, the current value of their savings, and the number of years until they retire.  The program will tell the user what fraction of their salary they need to save each month to achieve their retirement dreams.

For example,
> `How much do you currently have saved?`  1000

> `What is your current annual salary?`  60000

> `How many years until you retire?`  40

> `You need to save 6.58% of your salary to have $1000000 for retirement.`

We will make a couple broad assumptions in order to make the result at least somewhat plausible.  Assume that the saving account pays you interest with an annual rate of return (`r`) of 6% (i.e. `r=0.06`), compounded monthly, so that at the end of each month you receive `savings*(r/12)` to put back into your savings (note `r` is an annual rate, so `r/12` is the monthly rate). In other words, each month, your savings will be increased by the return on your investment plus the fraction of your monthly salary that you decide to save each month. Hopefully, you won't have the same salary for the rest of your life.  So, let's also assume that you start at some salary and that you will get a 3% raise every year until retirement.  

+++

## Write some small helper functions

The following functions are designed to *decompose* the problem into a collection of *abstract* functions with *low coupling* that can be put together to solve the larger problem in the `main` code.  These functions are designed to solved the problem by *iterating* over each month and calculating the amount of savings *accumulated* over your career.

+++

- **`monthly_contribution(salary, portion_saved)`** Returns the amount to be contributed to savings from the monthly salary where `salary` is the current monthly salary and `portion_saved` is the fraction of salary saved.  Example; if the monthly salary is \$6,000 and the portion saved is 10%, then the function should return \$600.

```{code-cell}

```

- **`monthly_interest(savings, annual_interest_rate)`** Returns the amount of interest accrued for the month on the current savings amount.  Example; if the savings account has \$100,000 and the annual interest rate is 12%, then the function will return \$1,000.

```{code-cell}

```

- **`is_anniversary(month_number)`** Returns True if the number of months since starting work (`month_number`) is an anniversary and thus you should get a raise.  Example; if you are in the 15th month of work the function should return False, if you are in your 36th month of work the function should return True.  Note that the first month of work should not considered an anniversary because you don't (typically) get a raise in your first month.

```{code-cell}

```

- **`apply_raise(salary, annual_raise)`** Returns the new salary after the annual raise has been applied to the current salary.  Example; a salary of \$1,000 with a raise of 3% the function should return \$1,030

```{code-cell}

```

## Write an `amount_saved` function

Using the helper functions written above, write a function that returns the amount saved by the time you retire.  

```{code-cell}

```

## Write some I/O helper functions

Write the following functions to help collect/validate user input and to format output to the user.  These are `I/O` (input/output) functions that control the flow of information to and from your program.  By separating I/O functions from your algorithm, you can re-use your algorithm code for different I/O cases.  For example, your algorithm might get data from a user on a website then output the result to that user on the website, or maybe it reads the input from a database and then outputs the result to another algorithm.  With separate I/O functions, you can use the same `saved` function for these different use cases.  For this lab, you only need to write I/O functions for user input and output.

+++

- **`get_annual_salary()`** Gets the annual salary from the user and returns the annual salary as a float.  You may assume that the user inputs a number, but you must check that it is a positive number and keep asking until the user enters a positive number.

```{code-cell}

```

- **`get_initial_savings()`** Asks the user 'Do you have have any current savings (y/n)? '  If they respond 'y', ask them what their current savings is and return the current savings as a float.  You may assume that the user inputs a number.  If they reply 'n', then return 0.  If they reply with anything other than 'y' or 'n', ask them again.

```{code-cell}

```

- **`get_months_to_retirement()`** Asks the user for the number of years until retirement and returns the number of months until retirement as an int.  You may assume that the user inputs a number, but do not assume the user inputs an integer.  They could enter 4.5, meaning 4 years and 6 months to retirement.  

```{code-cell}

```

- **`print_result(fraction, target)`** Print the result with the correct formatting where `fraction` is the fraction of the users salary they need to save to reach the `target` amount.  The correct formatting is given in the example above.  Note the output formatting requires the fraction given as a percent.

```{code-cell}

```

## Put it all together
In the `amount_saved` function you calculated how much you will have saved for retirement after a fixed number of years at a fixed fraction saved.  Use the `amount_saved` function to write an algorithm than determines what fraction of your salary you need to save in order have a million dollars at retirement.  In other words, the amount saved is now fixed (one million dollars) and the fraction saved is now the unknown variable.  

The assumed values:
* Savings have an annual return on investement of 6%.
* You get a 3% raise every year.
* Your target savings amount is $1,000,000.

Input values from the user are:
* Current amount of savings.
* Current annual salary
* The number of years until retirement.

Output:
* The percentage of salary required to save in the format given in the example at the begining of the lab.

+++

Initialize the following constants to represent these assumed values

 - RATE_OF_RETURN, annual rate of return on investment
 - ANNUAL_RAISE, the increase in your salary each year
 - TARGET_SAVINGS, the amount of money you want to have at retirement

```{code-cell}
# define contants here
RATE_OF_RETURN = 0.06      # annual rate of return on investment
ANNUAL_RAISE = 0.03        # the increase in your salary each year
TARGET_SAVINGS = 1e6       # the amount of money you want to have at retirement
```

```{code-cell}

```
