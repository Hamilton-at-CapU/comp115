---
kernelspec:
  name: python3
  display_name: Python 3
  language: python
site:
  hide_title_block: true
---

**Start here:** press the power button ⏻ at the top of the page. That starts Python in your browser and runs the setup cell below, which loads the code this lesson uses. Wait until it says *Python is ready.* (If nothing happens, run the cell below with ▶.)

```{code-cell}
:tags: [hide-input]

# Sets up Python to run in your browser. In Colab or Jupyter it only loads the lesson's code.
import sys
if sys.platform == 'emscripten':
    %pip install -q matplotlib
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

# Downloads and imports the code this lesson uses.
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
download('https://raw.githubusercontent.com/Hamilton-at-CapU/comp115/main/modules/diagram.py')
download('https://raw.githubusercontent.com/Hamilton-at-CapU/comp115/main/modules/jupyturtle.py')

import thinkpython

print('Python is ready.')
```

# Conditionals

The main topic of this chapter is the `if` statement, which executes different code depending on the state (or 'condition') of the program.
And with the `if` statement we'll be able to explore one of the most powerful ideas in computing, **recursion**.

But we'll start with a couple new features: boolean expressions, and logical operators.

+++

## Boolean Expressions

A **boolean expression** is an expression that is either true or false.
For example, the following expressions use the equals operator, `==`, which compares two values and produces `True` if they are equal and `False` otherwise:

```{code-cell}
5 == 5
```

```{code-cell}
5 == 7
```

A common error is to use a single equal sign (`=`) instead of a double equal sign (`==`).
Remember that `=` assigns a value to a variable and `==` compares two values.

```{code-cell}
x = 5
y = 7
```

```{code-cell}
x == y
```

`True` and `False` are special values that belong to the type `bool`;
they are not strings:

```{code-cell}
type(True)
```

```{code-cell}
type(False)
```

You may have noticed that `True` and `False` appear in a different font colour than the string versions `'True'` and `'False'`.

```{code-cell}
True
False
'True'
'False'
```

The `==` operator is one of the **relational operators**; the others are:

```{code-cell}
x != y               # x is not equal to y
```

```{code-cell}
x > y                # x is greater than y
```

```{code-cell}
x < y               # x is less than to y
```

```{code-cell}
x >= y               # x is greater than or equal to y
```

```{code-cell}
x <= y               # x is less than or equal to y
```

A relational operator is an operator that evaluates a Boolean (True/False) relationship between two operands (variables or literals).  The relational operators with numerical operands (`int` and `float`) work as one would expect from math, except for the `==` operator with `float` operands.  Because computers can not store decimal numbers with exact precision, two decimal numbers that you would expect to be equal could return `False`.

```{code-cell}
a = 0.1 + 0.2
b = 0.3
a == b
```

You can see why this is considered `False` if you print the values.

```{code-cell}
print(f'0.1 + 0.2 is actually {0.1 + 0.2}')
print(f'0.3 is actually {0.3}')
```

To overcome this, you can simply check if the absolute value of the difference between two `float` values is less than a really small number.

```{code-cell}
epsilon = 1e-9
abs(a - b) < epsilon
```

Note here that **epsilon** is just a common name for a really small number (also in math and physics), and `1e-9` is the same as `1 * 10**(-9)`.

Alternatively, the math library also provides an `isclose` function.

```{code-cell}
import math
math.isclose(a,b)
```



+++

## Logical operators

To combine boolean values into expressions, we can use **logical operators**.
The most common are `and`, ` or`, and `not`.
The meaning of these operators is similar to their meaning in English.
For example, the value of the following expression is `True` only if `x` is greater than `0` *and* less than `10`.

```{code-cell}
x > 0 and x < 10
```

The following expression is `True` if *either or both* of the conditions is true, that is, if the number is divisible by 2 *or* 3:

```{code-cell}
x % 2 == 0 or x % 3 == 0
```

Finally, the `not` operator negates a boolean expression, so the following expression is `True` if `x > y` is `False`.

```{code-cell}
not x > y
```

Strictly speaking, the operands of a logical operator should be boolean expressions, but Python is not very strict.
Any nonzero number is interpreted as `True`:

```{code-cell}
42 and True
```

This flexibility can be useful, but there are some subtleties to it that can be confusing.
You might want to avoid it.

+++

## if statements

In order to write useful programs, we almost always need the ability to
check conditions and change the behavior of the program accordingly.
**Conditional statements** give us this ability. The simplest form is
the `if` statement:

```{code-cell}
if x > 0:
    print('x is positive')
```

`if` is a Python keyword.
`if` statements have the same structure as function definitions: a
header followed by an indented statement or sequence of statements called a **block**.

The boolean expression after `if` is called the **condition**.
If it is true, the statements in the indented block run. If not, they don't.

There is no limit to the number of statements that can appear in the block, but there has to be at least one.
Occasionally, it is useful to have a block that does nothing -- usually as a place keeper for code you haven't written yet.
In that case, you can use the `pass` statement, which does nothing.

```{code-cell}
if x < 0:
    pass          # TODO: need to handle negative values!
```

The word `TODO` in a comment is a conventional reminder that there's something you need to do later.

+++

## The `else` clause

An `if` statement can have a second part, called an `else` clause.
The syntax looks like this:

```{code-cell}
if x % 2 == 0:
    print('x is even')
else:
    print('x is odd')
```

If the condition is true, the first indented statement runs; otherwise, the second indented statement runs.

In this example, if `x` is even, the remainder when `x` is divided by `2` is `0`, so the condition is true and the program displays `x is even`.
If `x` is odd, the remainder is `1`, so the condition
is false, and the program displays `x is odd`.

Since the condition must be true or false, exactly one of the alternatives will run.
The alternatives are called **branches**.

+++

## Chained Conditionals

Sometimes there are more than two possibilities and we need more than two branches.
One way to express a computation like that is a **chained conditional**, which includes an `elif` clause.

```{code-cell}
if x < y:
    print('x is less than y')
elif x > y:
    print('x is greater than y')
else:
    print('x and y are equal')
```

`elif` is an abbreviation of "else if".
There is no limit on the number of `elif` clauses.
If there is an `else` clause, it has to be at the end, but there doesn't have to be
one.

Each condition is checked in order.
If the first is false, the next is checked, and so on.
If one of them is true, the corresponding branch runs and the `if` statement ends.
Even if more than one condition is true, only the first true branch runs.

+++

## Nested Conditionals

One conditional can also be nested within another.
We could have written the example in the previous section like this:

```{code-cell}
if x == y:
    print('x and y are equal')
else:
    if x < y:
        print('x is less than y')
    else:
        print('x is greater than y')
```

The outer `if` statement contains two branches.
The first branch contains a simple statement. The second branch contains another `if` statement, which has two branches of its own.
Those two branches are both simple statements, although they could have been conditional statements as well.

Although the indentation of the statements makes the structure apparent, **nested conditionals** can be difficult to read.
I suggest you avoid them when you can.

Logical operators often provide a way to simplify nested conditional statements.
Here's an example with a nested conditional.

```{code-cell}
if 0 < x:
    if x < 10:
        print('x is a positive single-digit number.')
```

The `print` statement runs only if we make it past both conditionals, so we get the same effect with the `and` operator.

```{code-cell}
if 0 < x and x < 10:
    print('x is a positive single-digit number.')
```

For this kind of condition, Python provides a more concise option:

```{code-cell}
if 0 < x < 10:
    print('x is a positive single-digit number.')
```

## Return values and conditionals

If Python did not provide `abs`, we could write it like this.

```{code-cell}
def absolute_value(x):
    if x < 0:
        return -x
    else:
        return x
```

If `x` is negative, the first `return` statement returns `-x` and the function ends immediately.
Otherwise, the second `return` statement returns `x` and the function ends.
So this function is correct.

However, if you put `return` statements in a conditional, you have to make sure that every possible path through the program hits a `return` statement.
For example, here's an incorrect version of `absolute_value`.

```{code-cell}
def absolute_value_wrong(x):
    if x < 0:
        return -x
    if x > 0:
        return x
```

Here's what happens if we call this function with `0` as an argument.

```{code-cell}
absolute_value_wrong(0)
```

We get nothing! Here's the problem: when `x` is `0`, neither condition is true, and the function ends without hitting a `return` statement, which means that the return value is `None`, so Jupyter displays nothing.

As another example, here's a version of `absolute_value` with an extra `return` statement at the end.

```{code-cell}
def absolute_value_extra_return(x):
    if x < 0:
        return -x
    else:
        return x

    return 'This is dead code'
```

If `x` is negative, the first `return` statement runs and the function ends.
Otherwise the second `return` statement runs and the function ends.
Either way, we never get to the third `return` statement -- so it can never run.

Code that can never run is called **dead code**.
In general, dead code doesn't do any harm, but it often indicates a misunderstanding, and it might be confusing to someone trying to understand the program.

+++

## Boolean functions

Functions can return the boolean values `True` and `False`, which is often convenient for encapsulating a complex test in a function.
For example, `is_divisible` checks whether `x` is divisible by `y` with no remainder.

```{code-cell}
def is_divisible(x, y):
    if x % y == 0:
        return True
    else:
        return False
```

Here's how we use it.

```{code-cell}
is_divisible(6, 4)
```

```{code-cell}
is_divisible(6, 3)
```

Inside the function, the result of the `==` operator is a boolean, so we can write the
function more concisely by returning it directly.

```{code-cell}
def is_divisible(x, y):
    return x % y == 0
```

Boolean functions are often used in conditional statements.

```{code-cell}
if is_divisible(6, 2):
    print('divisible')
```

It might be tempting to write something like this:

```{code-cell}
if is_divisible(6, 2) == True:
    print('divisible')
```

But the comparison is unnecessary.

+++

## Incremental development

As you write larger functions, you might find yourself spending more
time debugging.
To deal with increasingly complex programs, you might want to try **incremental development**, which is a way of adding and testing only a small amount of code at a time.

As an example, suppose you want to find the distance between two points represented by the coordinates $(x_1, y_1)$ and $(x_2, y_2)$.
By the Pythagorean theorem, the distance is:

$$\mathrm{distance} = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$$

The first step is to consider what a `distance` function should look like in Python -- that is, what are the inputs (parameters) and what is the output (return value)?

For this function, the inputs are the coordinates of the points.
The return value is the distance.
Immediately you can write an outline of the function:

```{code-cell}
def distance(x1, y1, x2, y2):
    return 0.0
```

This version doesn't compute distances yet -- it always returns zero.
But it is a complete function with a return value, which means that you can test it before you make it more complicated.

To test the new function, we'll call it with sample arguments:

```{code-cell}
distance(1, 2, 4, 6)
```

I chose these values so that the horizontal distance is `3` and the
vertical distance is `4`.
That way, the result is `5`, the hypotenuse of a `3-4-5` right triangle. When testing a function, it is useful to know the right answer.

At this point we have confirmed that the function runs and returns a value, and we can start adding code to the body.
A good next step is to find the differences `x2 - x1` and `y2 - y1`.
Here's a version that stores those values in temporary variables and displays them.

```{code-cell}
def distance(x1, y1, x2, y2):
    dx = x2 - x1
    dy = y2 - y1
    print('dx is', dx)
    print('dy is', dy)
    return 0.0
```

If the function is working, it should display `dx is 3` and `dy is 4`.
If so, we know that the function is getting the right arguments and
performing the first computation correctly. If not, there are only a few
lines to check.

```{code-cell}
distance(1, 2, 4, 6)
```

Good so far. Next we compute the sum of squares of `dx` and `dy`:

```{code-cell}
def distance(x1, y1, x2, y2):
    dx = x2 - x1
    dy = y2 - y1
    dsquared = dx**2 + dy**2
    print('dsquared is: ', dsquared)
    return 0.0
```

Again, we can run the function and check the output, which should be `25`.

```{code-cell}
distance(1, 2, 4, 6)
```

Finally, we can use `math.sqrt` to compute the distance:

```{code-cell}
def distance(x1, y1, x2, y2):
    dx = x2 - x1
    dy = y2 - y1
    dsquared = dx**2 + dy**2
    result = math.sqrt(dsquared)
    print("result is", result)
```

And test it.

```{code-cell}
distance(1, 2, 4, 6)
```

The result is correct, but this version of the function displays the result rather than returning it, so the return value is `None`.

We can fix that by replacing the `print` function with a `return` statement.

```{code-cell}
def distance(x1, y1, x2, y2):
    dx = x2 - x1
    dy = y2 - y1
    dsquared = dx**2 + dy**2
    result = math.sqrt(dsquared)
    return result
```

This version of `distance` is a pure function.
If we call it like this, only the result is displayed.

```{code-cell}
distance(1, 2, 4, 6)
```

And if we assign the result to a variable, nothing is displayed.

```{code-cell}
d = distance(1, 2, 4, 6)
```

The `print` statements we wrote are useful for debugging, but once the function is working, we can remove them.
Code like that is called **scaffolding** because it is helpful for building the program but is not part of the final product.

This example demonstrates incremental development.
The key aspects of this process are:

1.  Start with a working program, make small changes, and test after every change.

2.  Use variables to hold intermediate values so you can display and check them.

3.  Once the program is working, remove the scaffolding.

At any point, if there is an error, you should have a good idea where it is.
Incremental development can save you a lot of debugging time.

+++

## Recursion

It is legal for a function to call itself.
It may not be obvious why that is a good thing, but it turns out to be one of the most magical things a program can do.
Here's an example.

```{code-cell}
def countdown(n):
    if n <= 0:
        print('Blastoff!')
    else:
        print(n)
        countdown(n-1)
```

If `n` is 0 or negative, `countdown` outputs the word, "Blastoff!" Otherwise, it
outputs `n` and then calls itself, passing `n-1` as an argument.

Here's what happens when we call this function with the argument `3`.

```{code-cell}
countdown(3)
```

The execution of `countdown` begins with `n=3`, and since `n` is greater
than `0`, it displays `3`, and then calls itself\...

> The execution of `countdown` begins with `n=2`, and since `n` is
> greater than `0`, it displays `2`, and then calls itself\...
>
> > The execution of `countdown` begins with `n=1`, and since `n` is
> > greater than `0`, it displays `1`, and then calls itself\...
> >
> > > The execution of `countdown` begins with `n=0`, and since `n` is
> > > not greater than `0`, it displays "Blastoff!" and returns.
> >
> > The `countdown` that got `n=1` returns.
>
> The `countdown` that got `n=2` returns.

The `countdown` that got `n=3` returns.

+++

A function that calls itself is **recursive**.
As another example, we can write a function that prints a string `n` times.

```{code-cell}
def print_n_times(string, n):
    if n > 0:
        print(string)
        print_n_times(string, n-1)
```

If `n` is positive, `print_n_times` displays the value of `string` and then calls itself, passing along `string` and `n-1` as arguments.

If `n` is `0` or negative, the condition is false and `print_n_times` does nothing.

Here's how it works.

```{code-cell}
print_n_times('Spam ', 4)
```

For simple examples like this, it is probably easier to use a `for`
loop. But we will see examples later that are hard to write with a `for`
loop and easy to write with recursion, so it is good to start early.

+++

## Stack diagrams for recursive functions

Here's a stack diagram that shows the frames created when we called `countdown` with `n = 3`.

```{code-cell}
from diagram import make_frame, Stack

frames = []
for n in [3,2,1,0]:
    d = dict(n=n)
    frame = make_frame(d, name='countdown', dy=-0.3, loc='left')
    frames.append(frame)

stack = Stack(frames, dy=-0.5)
```

```{code-cell}
from diagram import diagram, adjust


width, height, x, y = [1.74, 2.04, 1.05, 1.77]
ax = diagram(width, height)
bbox = stack.draw(ax, x, y)
# adjust(x, y, bbox)
```

The four `countdown` frames have different values for the parameter `n`.
The bottom of the stack, where `n=0`, is called the **base case**.
It does not make a recursive call, so there are no more frames.

```{code-cell}
from diagram import make_frame, Stack
from diagram import diagram, adjust

frames = []
for n in [2,1,0]:
    d = dict(string='Hello', n=n)
    frame = make_frame(d, name='print_n_times', dx=1.3, loc='left')
    frames.append(frame)

stack = Stack(frames, dy=-0.5)

width, height, x, y = [3.53, 1.54, 1.54, 1.27]
ax = diagram(width, height)
bbox = stack.draw(ax, x, y)
# adjust(x, y, bbox)
```

## Infinite recursion

If a recursion never reaches a base case, it goes on making recursive
calls forever, and the program never terminates. This is known as
**infinite recursion**, and it is generally not a good idea.
Here's a minimal function with an infinite recursion.

```{code-cell}
def recurse():
    recurse()
```

Every time `recurse` is called, it calls itself, which creates another frame.
In Python, there is a limit to the number of frames that can be on the stack at the same time.
If a program exceeds the limit, it causes a runtime error.

```{code-cell}
%xmode Context
```

```{code-cell}
%%expect RecursionError

recurse()
```

The traceback indicates that there were almost 3000 frames on the stack when the error occurred.

If you encounter an infinite recursion by accident, review your function to confirm that there is a base case that does not make a recursive call. And if there is a base case, check whether you are guaranteed to reach it.

```{code-cell}

```

## Recursion with return values

Now that we can write functions with return values, we can write recursive functions with return values, and with that capability, we have passed an important threshold -- the subset of Python we have is now **Turing complete**, which means that we can perform any computation that can be described by an algorithm.

To demonstrate recursion with return values, we'll evaluate a few recursively defined mathematical functions.
A recursive definition is similar to a circular definition, in the sense that the definition refers to the thing being defined. A truly circular definition is not very useful:

> vorpal: An adjective used to describe something that is vorpal.

If you saw that definition in the dictionary, you might be annoyed.
On the other hand, if you looked up the definition of the factorial function, denoted with the symbol $!$, you might get something like this:

$$\begin{aligned}
0! &= 1 \\
n! &= n~(n-1)!
\end{aligned}$$

This definition says that the factorial of $0$ is $1$, and the factorial of any other value, $n$, is $n$ multiplied by the factorial of $n-1$.

If you can write a recursive definition of something, you can write a Python program to evaluate it.
Following an incremental development process, we'll start with a function that take `n` as a parameter and always returns `0`.

```{code-cell}
def factorial(n):
    return 0
```

Now let's add the first part of the definition -- if the argument happens to be `0`, all we have to do is return `1`:

```{code-cell}
def factorial(n):
    if n == 0:
        return 1
    else:
        return 0
```

Now let's fill in the second part -- if `n` is not `0`, we have to make a recursive
call to find the factorial of `n-1` and then multiply the result by `n`:

```{code-cell}
def factorial(n):
    if n == 0:
        return 1
    else:
        recurse = factorial(n-1)
        return n * recurse
```

The flow of execution for this program is similar to the flow of `countdown` in Chapter 5.
If we call `factorial` with the value `3`:

Since `3` is not `0`, we take the second branch and calculate the factorial
of `n-1`\...

> Since `2` is not `0`, we take the second branch and calculate the
> factorial of `n-1`\...
>
> > Since `1` is not `0`, we take the second branch and calculate the
> > factorial of `n-1`\...
> >
> > > Since `0` equals `0`, we take the first branch and return `1` without
> > > making any more recursive calls.
> >
> > The return value, `1`, is multiplied by `n`, which is `1`, and the
> > result is returned.
>
> The return value, `1`, is multiplied by `n`, which is `2`, and the result
> is returned.

The return value `2` is multiplied by `n`, which is `3`, and the result,
`6`, becomes the return value of the function call that started the whole
process.

The following figure shows the stack diagram for this sequence of function calls.

```{code-cell}
from diagram import Frame, Stack, make_binding

main = Frame([], name='__main__', loc='left')
frames = [main]

ns = 3, 2, 1
recurses = 2, 1, 1
results = 6, 2, 1

for n, recurse, result in zip(ns, recurses, results):
    binding1 = make_binding('n', n)
    binding2 = make_binding('recurse', recurse)
    frame = Frame([binding1, binding2],
                  name='factorial', value=result,
                  loc='left', dx=1.2)
    frames.append(frame)

binding1 = make_binding('n', 0)
frame = Frame([binding1], name='factorial', value=1,
              shim=1.2, loc='left', dx=1.4)
frames.append(frame)

stack = Stack(frames, dy=-0.45)
```

```{code-cell}
from diagram import diagram, adjust

width, height, x, y = [2.74, 2.26, 0.73, 2.05]
ax = diagram(width, height)
bbox = stack.draw(ax, x, y)
# adjust(x, y, bbox)
```

The return values are shown being passed back up the stack.
In each frame, the return value is the product of `n` and `recurse`.

In the last frame, the local variable `recurse` does not exist because the branch that creates it does not run.

+++

## Leap of faith

Following the flow of execution is one way to read programs, but it can quickly become overwhelming. An alternative is what I call the "leap of faith". When you come to a function call, instead of following the flow of execution, you *assume* that the function works correctly and returns the right result.

In fact, you are already practicing this leap of faith when you use built-in functions.
When you call `abs` or `math.sqrt`, you don't examine the bodies of those functions -- you just assume that they work.

The same is true when you call one of your own functions. For example, earlier we wrote a function called `is_divisible` that determines whether one number is divisible by another. Once we convince ourselves that this function is correct, we can use it without looking at the body again.

The same is true of recursive programs.
When you get to the recursive call, instead of following the flow of execution, you should assume that the recursive call works and then ask yourself, "Assuming that I can compute the factorial of $n-1$, can I compute the factorial of $n$?"
The recursive definition of factorial implies that you can, by multiplying by $n$.

Of course, it's a bit strange to assume that the function works correctly when you haven't finished writing it, but that's why it's called a leap of faith!

+++

## Fibonacci

After `factorial`, the most common example of a recursive function is `fibonacci`, which has the following definition:

$$\begin{aligned}
\mathrm{fibonacci}(0) &= 0 \\
\mathrm{fibonacci}(1) &= 1 \\
\mathrm{fibonacci}(n) &= \mathrm{fibonacci}(n-1) + \mathrm{fibonacci}(n-2)
\end{aligned}$$

Translated into Python, it looks like this:

```{code-cell}
def fibonacci(n):
    if n == 0:
        return 0
    elif  n == 1:
        return 1
    else:
        return fibonacci(n-1) + fibonacci(n-2)
```

If you try to follow the flow of execution here, even for small values of $n$, your head explodes.
But according to the leap of faith, if you assume that the two recursive calls work correctly, you can be confident that the last `return` statement is correct.

As an aside, this way of computing Fibonacci numbers is very inefficient.
There are ways to improve it that we may discuss in later lessons.

+++

## Keyboard input


As we have seen briefly before, Python provides a built-in function called `input` that stops the program and waits for the user to type something. When the user presses *Return* or *Enter*, the program resumes and `input` returns what the user typed as a string.

```{code-cell}
text = input()
text
```

Before getting input from the user, you might want to display a prompt
telling the user what to type. `input` can take a prompt as an argument:

```{code-cell}
name = input('What...is your name?\n')
name
```

The sequence `\n` at the end of the prompt represents a **newline**, which is a special character that causes a line break -- that way the user's input appears below the prompt.

If you expect the user to type an integer, you can use the `int` function to convert the return value to `int`.

```{code-cell}
%%expect ValueError
prompt = 'What...is the airspeed velocity of an unladen swallow?\n'
speed = int(input(prompt))
speed
```

But if they type something that's not an integer, you'll get a runtime error - specifically a `ValueError`.  Try the above code block with an integer input, then again with a non-integer input.  We will see how to handle this kind of error next.

+++

## Checking types

What happens if we call `factorial` and give it `1.5` as an argument?

```{code-cell}
%%expect RecursionError

factorial(1.5)
```

It looks like an infinite recursion. How can that be? The function has base cases when `n == 1` or `n == 0`.
But if `n` is not an integer, we can *miss* the base case and recurse forever.

In this example, the initial value of `n` is `1.5`.
In the first recursive call, the value of `n` is `0.5`.
In the next, it is `-0.5`.
From there, it gets smaller (more negative), but it will never be `0`.

To avoid infinite recursion we can use the built-in function `isinstance` to check the type of the argument.
Here's how we check whether a value is an integer.

```{code-cell}
isinstance(3, int)
```

```{code-cell}
isinstance(1.5, int)
```

Now here's a version of `factorial` with error-checking.

```{code-cell}
def factorial(n):
    if not isinstance(n, int):
        print('factorial is only defined for integers.')
        return None
    elif n < 0:
        print('factorial is not defined for negative numbers.')
        return None
    elif n == 0:
        return 1
    else:
        return n * factorial(n-1)
```

First it checks whether `n` is an integer.
If not, it displays an error message and returns `None`.

```{code-cell}
factorial('crunchy frog')
```

Then it checks whether `n` is negative.
If so, it displays an error message and returns `None.`

```{code-cell}
factorial(-2)
```

If we get past both checks, we know that `n` is a non-negative integer, so we can be confident the recursion will terminate.
Checking the parameters of a function to make sure they have the correct types and values is called **input validation**.

+++

## Debugging

When a syntax or runtime error occurs, the error message contains a lot
of information, but it can be overwhelming. The most useful parts are
usually:

-   What kind of error it was, and

-   Where it occurred.

Syntax errors are usually easy to find, but there are a few gotchas.
Errors related to spaces and tabs can be tricky because they are invisible
and we are used to ignoring them.

```{code-cell}
%%expect IndentationError
x = 5
 y = 6
```

In this example, the problem is that the second line is indented by one space.
But the error message points to `y`, which is misleading.
Error messages indicate where the problem was discovered, but the actual error might be earlier in the code.

The same is true of runtime errors.
For example, suppose you are trying to convert a ratio to decibels, like this:

```{code-cell}
%xmode Context
```

```{code-cell}
%%expect ValueError
import math
numerator = 9
denominator = 10
ratio = numerator // denominator
decibels = 10 * math.log10(ratio)
```

The error message indicates line 5, but there is nothing wrong with that line.
The problem is in line 4, which uses integer division instead of floating-point division -- as a result, the value of `ratio` is `0`.
When we call `math.log10`, we get a `ValueError` with the message `math domain error`, because `0` is not in the "domain" of valid arguments for `math.log10`, because the logarithm of `0` is undefined.

In general, you should take the time to read error messages carefully, but don't assume that everything they say is correct.

+++

## Debugging

Breaking a large program into smaller functions creates natural checkpoints for debugging.
If a function is not working, there are three possibilities to consider:

-   There is something wrong with the arguments the function is getting -- that is, a precondition is violated.

-   There is something wrong with the function -- that is, a postcondition is violated.

-   The caller is doing something wrong with the return value.

To rule out the first possibility, you can add a `print` statement at the beginning of the function that displays the values of the parameters (and maybe their types).
Or you can write code that checks the preconditions explicitly.

If the parameters look good, you can add a `print` statement before each `return` statement and display the return value.
If possible, call the function with arguments that make it easy check the result.

If the function seems to be working, look at the function call to make sure the return value is being used correctly -- or used at all!

Adding `print` statements at the beginning and end of a function can help make the flow of execution more visible.
For example, here is a version of `factorial` with print statements:

```{code-cell}
def factorial(n):
    space = ' ' * (4 * n)
    print(space, 'factorial', n)
    if n == 0:
        print(space, 'returning 1')
        return 1
    else:
        recurse = factorial(n-1)
        result = n * recurse
        print(space, 'returning', result)
        return result
```

`space` is a string of space characters that controls the indentation of
the output. Here is the result of `factorial(3)` :

```{code-cell}
factorial(3)
```

If you are confused about the flow of execution, this kind of output can be helpful.
It takes some time to develop effective scaffolding, but a little bit of scaffolding can save a lot of debugging.

+++

## Glossary

**block:**
One or more statements indented to indicate they are part of another statement.

**boolean expression:**
An expression whose value is either `True` or `False`.

**branch:**
One of the alternative sequences of statements in a conditional statement.

**condition:**
The boolean expression in a conditional statement that determines which branch runs.

**conditional statement:**
A statement that controls the flow of execution depending on some condition.

**chained conditional:**
A conditional statement with a series of alternative branches.

**nested conditional:**
A conditional statement that appears in one of the branches of another conditional statement.

**input validation:**
Checking the parameters of a function to make sure they have the correct types and values

**logical operator:**
One of the operators that combines boolean expressions, including `and`, `or`, and `not`.

**newline:**
A character that creates a line break between two parts of a string.

**relational operator:**
One of the operators that compares its operands: `==`, `!=`, `>`, `<`, `>=`, and `<=`.

**recursion:**
The process of calling the function that is currently executing.

**recursive:**
A function that calls itself is recursive.

**base case:**
A conditional branch in a recursive function that does not make a recursive call.

**infinite recursion:**
A recursion that doesn't have a base case, or never reaches it.
Eventually, an infinite recursion causes a runtime error.

**incremental development:**
A program development plan intended to avoid debugging by adding and testing only a small amount of code at a time.

**scaffolding:**
 Code that is used during program development but is not part of the final version.

**Turing complete:**
A language, or subset of a language, is Turing complete if it can perform any computation that can be described by an algorithm.

+++

## Exercises

```{code-cell}
# This cell tells Jupyter to provide detailed debugging information
# when a runtime error occurs. Run it before working on the exercises.

%xmode Verbose
```

### Ask a virtual assistant

* Ask a virtual assistant, "What are some uses of the modulus operator?"

* Python provides operators to compute the logical operations `and`, `or`, and `not`, but it doesn't have an operator that computes the exclusive `or` operation, usually written `xor`. Ask an assistant "What is the logical xor operation and how do I compute it in Python?"

In this chapter, we saw two ways to write an `if` statement with three branches, using a chained conditional or a nested conditional.
You can use a virtual assistant to convert from one to the other.
For example, ask a VA, "Convert this statement to a chained conditional."

```{code-cell}
x = 5
y = 7
```

```{code-cell}
if x == y:
    print('x and y are equal')
else:
    if x < y:
        print('x is less than y')
    else:
        print('x is greater than y')
```

Ask a VA, "Rewrite this statement with a single conditional."

```{code-cell}
if 0 < x:
    if x < 10:
        print('x is a positive single-digit number.')
```

See if a VA can simplify this unnecessary complexity.

```{code-cell}
if not x <= 0 and not x >= 10:
    print('x is a positive single-digit number.')
```

Here's an attempt at a recursive function that counts down by two.

```{code-cell}
def countdown_by_two(n):
    if n == 0:
        print('Blastoff!')
    else:
        print(n)
        countdown_by_two(n-2)
```

It seems to work.

```{code-cell}
countdown_by_two(6)
```

But it has an error. Ask a virtual assistant what's wrong and how to fix it.
Paste the solution it provides back here and test it.

+++

### Ask a virtual assistant

In this chapter, we saw an incorrect function that can end without returning a value.

```{code-cell}
def absolute_value_wrong(x):
    if x < 0:
        return -x
    if x > 0:
        return x
```

And a version of the same function that has dead code at the end.

```{code-cell}
def absolute_value_extra_return(x):
    if x < 0:
        return -x
    else:
        return x

    return 'This is dead code.'
```

And we saw the following example, which is correct but not idiomatic.

```{code-cell}
def is_divisible(x, y):
    if x % y == 0:
        return True
    else:
        return False
```

Ask a virtual assistant what's wrong with each of these functions and see if it can spot the errors or improve the style.

Then ask "Write a function that takes coordinates of two points and computes the distance between them." See if the result resembles the version of `distance` we wrote in this chapter.

+++

### Exercise

The `time` module provides a function, also called `time`, that returns
returns the number of seconds since the "Unix epoch", which is January 1, 1970, 00:00:00 UTC (Coordinated Universal Time).

```{code-cell}
from time import time

now = time()
now
```

Use integer division and the modulus operator to compute the number of days since January 1, 1970 and the current time of day in hours, minutes, and seconds.

+++

You can read more about the `time` module at <https://docs.python.org/3/library/time.html>.

```{code-cell}

```

```{code-cell}

```

```{code-cell}

```

```{code-cell}

```

### Exercise

If you are given three sticks, you may or may not be able to arrange
them in a triangle. For example, if one of the sticks is 12 inches long
and the other two are one inch long, you will not be able to get the
short sticks to meet in the middle. For any three lengths, there is a
test to see if it is possible to form a triangle:

> If any of the three lengths is greater than the sum of the other two,
> then you cannot form a triangle. Otherwise, you can. (If the sum of
> two lengths equals the third, they form what is called a "degenerate"
> triangle.)

Write a function named `is_triangle` that takes three integers as
arguments, and that prints either "Yes" or "No", depending on
whether you can or cannot form a triangle from sticks with the given
lengths. Hint: Use a chained conditional.

```{code-cell}

```

Test your function with the following cases.

```{code-cell}
is_triangle(4, 5, 6)   # should be Yes
```

```{code-cell}
is_triangle(1, 2, 3)   # should be Yes
```

```{code-cell}
is_triangle(6, 2, 3)   # should be No
```

```{code-cell}
is_triangle(1, 1, 12)   # should be No
```

### Exercise

What is the output of the following program? Draw a stack diagram that
shows the state of the program when it prints the result.

```{code-cell}
def recurse(n, s):
    if n == 0:
        print(s)
    else:
        recurse(n-1, n+s)

recurse(3, 0)
```

```{code-cell}

```

```{code-cell}

```

### Exercise

The following exercises use the `jupyturtle` module, described in Lesson 2.

Read the following function and see if you can figure out what it does.
Then run it and see if you got it right.
Adjust the values of `length`, `angle` and `factor` and see what effect they have on the result.
If you are not sure you understand how it works, try asking a virtual assistant.

```{code-cell}
from jupyturtle import forward, left, right, back

def draw(length):
    angle = 50
    factor = 0.6

    if length > 5:
        forward(length)
        left(angle)
        draw(factor * length)
        right(2 * angle)
        draw(factor * length)
        left(angle)
        back(length)
```

```{code-cell}

```

### Exercise

Ask a virtual assistant "What is the Koch curve?"

To draw a Koch curve with length `x`, all you
have to do is

1.  Draw a Koch curve with length `x/3`.

2.  Turn left 60 degrees.

3.  Draw a Koch curve with length `x/3`.

4.  Turn right 120 degrees.

5.  Draw a Koch curve with length `x/3`.

6.  Turn left 60 degrees.

7.  Draw a Koch curve with length `x/3`.

The exception is if `x` is less than `5` -- in that case, you can just draw a straight line with length `x`.

Write a function called `koch` that takes `x` as an argument and draws a Koch curve with the given length.

```{code-cell}

```

The result should look like this:

```{code-cell}
make_turtle(delay=0)
koch(120)
```

Once you have koch working, you can use this loop to draw three Koch curves in the shape of a snowflake.

```{code-cell}
make_turtle(delay=0, height=300)
for i in range(3):
    koch(120)
    right(120)
```

### Exercise

Virtual assistants know about the functions in the `jupyturtle` module, but there are many versions of these functions, with different names, so a VA might not know which one you are talking about.

To solve this problem, you can provide additional information before you ask a question.
For example, you could start a prompt with "Here's a program that uses the `jupyturtle` module," and then paste in one of the examples from this chapter.
After that, the VA should be able to generate code that uses this module.

As an example, ask a VA for a program that draws a Sierpiński triangle.
The code you get should be a good starting place, but you might have to do some debugging.
If the first attempt doesn't work, you can tell the VA what happened and ask for help -- or you can debug it yourself.

```{code-cell}

```

Here's what the result might look like, although the version you get might be different.

```{code-cell}
make_turtle(delay=0, height=200)

draw_sierpinski(100, 3)
```

### Ask a virtual assistant

In this chapter, we saw an incorrect function that can end without returning a value.

```{code-cell}
def absolute_value_wrong(x):
    if x < 0:
        return -x
    if x > 0:
        return x
```

And a version of the same function that has dead code at the end.

```{code-cell}
def absolute_value_extra_return(x):
    if x < 0:
        return -x
    else:
        return x

    return 'This is dead code.'
```

And we saw the following example, which is correct but not idiomatic.

```{code-cell}
def is_divisible(x, y):
    if x % y == 0:
        return True
    else:
        return False
```

Ask a virtual assistant what's wrong with each of these functions and see if it can spot the errors or improve the style.

Then ask "Write a function that takes coordinates of two points and computes the distance between them." See if the result resembles the version of `distance` we wrote in this chapter.

+++

[Think Python: 3rd Edition](https://allendowney.github.io/ThinkPython/index.html)

Copyright 2024 [Allen B. Downey](https://allendowney.com), with modifications by Andrew Hamilton (2026)

Code license: [MIT License](https://mit-license.org/)

Text license: [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-nc-sa/4.0/)
