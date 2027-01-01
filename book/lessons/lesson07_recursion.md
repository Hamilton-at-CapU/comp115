---
kernelspec:
  name: python3
  display_name: Python 3
  language: python
site:
  hide_title_block: true
---

Press **Start Python** to start Python in your browser and run the setup code for this lesson. Wait until it says *Lesson is ready.*

```{code-cell}
:tags: [hide-input]

# Sets up Python to run in your browser. In Colab or Jupyter it only loads the lesson's code.
import sys
if sys.platform == 'emscripten':
    %pip install -q matplotlib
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

print('Lesson is ready.')
```

# Recursion

In Lesson 2 we saw that one function can call another.
In this lesson we'll see that a function can also call *itself*, which is one of the most powerful ideas in computing: **recursion**.

We'll use the `if` statement from Lesson 3 to decide when a function should call itself and when it should stop.

+++

## Functions that call themselves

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
loop. But some problems are hard to write with a `for`
loop and easy to write with recursion.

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

We can also write recursive functions with return values, and with that capability, we have passed an important threshold -- the subset of Python we have is now **Turing complete**, which means that we can perform any computation that can be described by an algorithm.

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

The flow of execution for this program is similar to the flow of `countdown` earlier in this lesson.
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

The same is true when you call one of your own functions. For example, in Lesson 3 we wrote a function called `is_divisible` that determines whether one number is divisible by another. Once we convince ourselves that this function is correct, we can use it without looking at the body again.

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

## Checking types

What happens if we call `factorial` and give it `1.5` as an argument?

```{code-cell}
%%expect RecursionError

factorial(1.5)
```

It looks like an infinite recursion. How can that be? The function has a base case when `n == 0`.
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

## Debugging recursive functions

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

**input validation:**
Checking the parameters of a function to make sure they have the correct types and values

**recursion:**
The process of calling the function that is currently executing.

**recursive:**
A function that calls itself is recursive.

**base case:**
A conditional branch in a recursive function that does not make a recursive call.

**infinite recursion:**
A recursion that doesn't have a base case, or never reaches it.
Eventually, an infinite recursion causes a runtime error.

**Turing complete:**
A language, or subset of a language, is Turing complete if it can perform any computation that can be described by an algorithm.

+++

## Exercises

```{code-cell}
# This cell tells Jupyter to provide detailed debugging information
# when a runtime error occurs. Run it before working on the exercises.

%xmode Verbose
```

### Ask an AI assistant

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

But it has an error. Ask an AI assistant what's wrong and how to fix it.
Paste the solution it provides back here and test it.

+++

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
If you are not sure you understand how it works, try asking an AI assistant.

```{code-cell}
from jupyturtle import make_turtle, forward, left, right, back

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

Ask an AI assistant "What is the Koch curve?"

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

AI assistants know about the functions in the `jupyturtle` module, but there are many versions of these functions, with different names, so an AI assistant might not know which one you are talking about.

To solve this problem, you can provide additional information before you ask a question.
For example, you could start a prompt with "Here's a program that uses the `jupyturtle` module," and then paste in one of the examples from this lesson.
After that, the AI assistant should be able to generate code that uses this module.

As an example, ask an AI assistant for a program that draws a Sierpiński triangle.
The code you get should be a good starting place, but you might have to do some debugging.
If the first attempt doesn't work, you can tell the AI assistant what happened and ask for help -- or you can debug it yourself.

```{code-cell}

```

Here's what the result might look like, although the version you get might be different.

```{code-cell}
make_turtle(delay=0, height=200)

draw_sierpinski(100, 3)
```
