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

import thinkpython

print('Python is ready.')
```

# Classes 

At this point you know how to use functions to organize code and how to use built-in types to organize data.
The next step is **object-oriented programming**, which uses programmer-defined types to organize both code and data.

Python is an **object-oriented language** -- that is, it provides features that support object-oriented programming, which has these defining characteristics:

-   Most of the computation is expressed in terms of operations on objects.

-   Objects often represent things in the real world, and **methods** often correspond to the ways things in the real world interact.

-   Programs include class and method definitions.

+++

## Programmer-defined types

We have used many of Python's built-in types, like `int`, `float`, `string`, `dictionary` -- now we will define a new type.
As a first example, we'll create a type called `Time` that represents a time of day.
A programmer-defined type is called a **class**.
A class definition looks like this:

```{code-cell}
class Time:
    """Represents a time of day."""
```

The header indicates that the new class is called `Time`.
The body is a docstring that explains what the class is for.
Defining a class creates a **class object**.

The class object is like a factory for creating objects.
To create a `Time` object, you call `Time` as if it were a function.

```{code-cell}
lunch = Time()
```

The result is a new object whose type is `__main__.Time`, where `__main__` is the name of the  module where `Time` is defined.

```{code-cell}
type(lunch)
```

When you print an object, Python tells you what type it is and where it is stored in memory (the prefix `0x` means that the following number is in hexadecimal).

```{code-cell}
print(lunch)
```

Creating a new object is called **instantiation**, and the object is an **instance** of the class.

+++

## Attributes

An object can contain variables, which are called **attributes** and pronounced with the emphasis on the first syllable, like "AT-trib-ute", rather than the second syllable, like "a-TRIB-ute".
We can create attributes using dot notation.

```{code-cell}
lunch.hour = 11
lunch.minute = 59
lunch.second = 1
```

This example creates attributes called `hour`, `minute`, and `second`, which contain the hours, minutes, and seconds of the time `11:59:01`, which is lunch time as far as I am concerned.

The following diagram shows the state of `lunch` and its attributes after these assignments. 

```{code-cell}
from diagram import make_frame, make_binding

d1 = dict(hour=11, minute=59, second=1)
frame = make_frame(d1, name='Time', dy=-0.3, offsetx=0.48)
binding = make_binding('lunch', frame)
```

```{code-cell}
from diagram import diagram, adjust

width, height, x, y = [1.77, 1.24, 0.25, 0.86]
ax = diagram(width, height)
bbox = binding.draw(ax, x, y)
#adjust(x, y, bbox)
```

The variable `lunch` refers to a `Time` object, which contains three attributes. 
Each attribute refers to an integer.
A state diagram like this -- which shows an object and its attributes -- is called an **object diagram**.

You can read the value of an attribute using the dot operator.

```{code-cell}
lunch.hour
```

You can use an attribute as part of any expression.

```{code-cell}
total_minutes = lunch.hour * 60 + lunch.minute
total_minutes
```

And you can use the dot operator in an expression in an f-string.

```{code-cell}
f'{lunch.hour}:{lunch.minute}:{lunch.second}'
```

But notice that the previous example is not in the standard format.
To fix it, we have to print the `minute` and `second` attributes with a leading zero.
We can do that by extending the expressions in curly braces with a **format specifier**.
In the following example, the format specifiers indicate that `minute` and `second` should be displayed with at least two digits and a leading zero if needed.

```{code-cell}
f'{lunch.hour}:{lunch.minute:02d}:{lunch.second:02d}'
```

We'll use this f-string to write a function that displays the value of a `Time`object.
You can pass an object as an argument in the usual way.
For example, the following function takes a `Time` object as an argument. 

```{code-cell}
def print_time(time):
    s = f'{time.hour:02d}:{time.minute:02d}:{time.second:02d}'
    print(s)
```

When we call it, we can pass `lunch` as an argument.

```{code-cell}
print_time(lunch)
```

## Objects as return values

Functions can return objects. For example, `make_time` takes parameters called `hour`, `minute`, and `second`, stores them as attributes in a `Time` object, and returns the new object.

```{code-cell}
def make_time(hour, minute, second):
    time = Time()
    time.hour = hour
    time.minute = minute
    time.second = second
    return time
```

It might be surprising that the parameters have the same names as the attributes, but that's a common way to write a function like this.
Here's how we use `make_time` to create a `Time` object.

```{code-cell}
time = make_time(11, 59, 1)
print_time(time)
```

## Objects are mutable

Suppose you are going to a screening of a movie, like *Monty Python and the Holy Grail*, which starts at `9:20 PM` and runs for `92` minutes, which is one hour `32` minutes.
What time will the movie end?

First, we'll create a `Time` object that represents the start time.

```{code-cell}
start = make_time(9, 20, 0)
print_time(start)
```

To find the end time, we can modify the attributes of the `Time` object, adding the duration of the movie.

```{code-cell}
start.hour += 1
start.minute += 32
print_time(start)
```

The movie will be over at 10:52 PM.

Let's encapsulate this computation in a function and generalize it to take the duration of the movie in three parameters: `hours`, `minutes`, and `seconds`.

```{code-cell}
def increment_time(time, hours, minutes, seconds):
    time.hour += hours
    time.minute += minutes
    time.second += seconds
```

Here is an example that demonstrates the effect.

```{code-cell}
start = make_time(9, 20, 0)
increment_time(start, 1, 32, 0)
print_time(start)
```

The following stack diagram shows the state of the program just before `increment_time` modifies the object.

```{code-cell}
from diagram import Frame, Binding, Value, Stack

d1 = dict(hour=9, minute=20, second=0)
obj1 = make_frame(d1, name='Time', dy=-0.25, offsetx=0.78)

binding1 = make_binding('start', frame, draw_value=False, dx=0.7)
frame1 = Frame([binding1], name='__main__', loc='left', offsetx=-0.2)

binding2 = Binding(Value('time'), draw_value=False, dx=0.7, dy=0.35)
binding3 = make_binding('hours', 1)
binding4 = make_binding('minutes',32)
binding5 = make_binding('seconds', 0)
frame2 = Frame([binding2, binding3, binding4, binding5], name='increment_time', 
               loc='left', dy=-0.25, offsetx=0.08)

stack = Stack([frame1, frame2], dx=-0.3, dy=-0.5)
```

```{code-cell}
from diagram import Bbox

width, height, x, y = [3.4, 1.89, 1.75, 1.5]
ax = diagram(width, height)
bbox1 = stack.draw(ax, x, y)
bbox2 = obj1.draw(ax, x+0.23, y)
bbox = Bbox.union([bbox1, bbox2])
# adjust(x, y, bbox)
```

Inside the function, `time` is an alias for `start`, so when `time` is modified, `start` changes.

This function works, but after it runs, we're left with a variable named `start` that refers to an object that represents the *end* time, and we no longer have an object that represents the start time.
It would be better to leave `start` unchanged and make a new object to represent the end time.
We can do that by copying `start` and modifying the copy.

+++

## Copying

The `copy` module provides a function called `copy` that can duplicate any object.
We can import it like this.

```{code-cell}
from copy import copy
```

To see how it works, let's start with a new `Time` object that represents the start time of the movie.

```{code-cell}
start = make_time(9, 20, 0)
```

And make a copy.

```{code-cell}
end = copy(start)
```

Now `start` and `end` contain the same data.

```{code-cell}
print_time(start)
print_time(end)
```

But the `is` operator confirms that they are not the same object.

```{code-cell}
start is end
```

Let's see what the `==` operator does.

```{code-cell}
start == end
```

You might expect `==` to yield `True` because the objects contain the same data.
But for programmer-defined classes, the default behavior of the `==` operator is the same as the `is` operator -- it checks identity, not equivalence.

+++

## Pure functions

We can use `copy` to write pure functions that don't modify their parameters.
For example, here's a function that takes a `Time` object and a duration in hours, minutes and seconds.
It makes a copy of the original object, uses `increment_time` to modify the copy, and returns it.

```{code-cell}
def add_time(time, hours, minutes, seconds):
    total = copy(time)
    increment_time(total, hours, minutes, seconds)
    return total
```

Here's how we use it.

```{code-cell}
end = add_time(start, 1, 32, 0)
print_time(end)
```

The return value is a new object representing the end time of the movie.
And we can confirm that `start` is unchanged.

```{code-cell}
print_time(start)
```

`add_time` is a **pure function** because it does not modify any of the objects passed to it as arguments and its only effect is to return a value.

Anything that can be done with impure functions can also be done with pure functions.
In fact, some programming languages only allow pure functions.
Programs that use pure functions might be less error-prone, but impure functions are sometimes convenient and can be more efficient.

In general, I suggest you write pure functions whenever it is reasonable and resort to impure functions only if there is a compelling advantage.
This approach might be called a **functional programming style**.

+++

## Prototype and patch

In the previous example, `increment_time` and `add_time` seem to work, but if we try another example, we'll see that they are not quite correct.

Suppose you arrive at the theater and discover that the movie starts at `9:40`, not `9:20`.
Here's what happens when we compute the updated end time.

```{code-cell}
start = make_time(9, 40, 0)
end = add_time(start, 1, 32, 0)
print_time(end)
```

The result is not a valid time.
The problem is that `increment_time` does not deal with cases where the number of seconds or minutes adds up to more than `60`.

Here's an improved version that checks whether `second` exceeds or equals `60` -- if so, it increments `minute` -- then checks whether `minute` exceeds or equals `60` -- if so, it increments `hour`.

```{code-cell}
def increment_time(time, hours, minutes, seconds):
    time.hour += hours
    time.minute += minutes
    time.second += seconds

    if time.second >= 60:
        time.second -= 60
        time.minute += 1

    if time.minute >= 60:
        time.minute -= 60
        time.hour += 1
```

Fixing `increment_time` also fixes `add_time`, which uses it.
So now the previous example works correctly.

```{code-cell}
end = add_time(start, 1, 32, 0)
print_time(end)
```

But this function is still not correct, because the arguments might be bigger than `60`.
For example, suppose we are given the run time as `92` minutes, rather than `1` hours and `32` minutes.
We might call `add_time` like this.

```{code-cell}
end = add_time(start, 0, 92, 0)
print_time(end)
```

The result is not a valid time.
So let's try a different approach, using the `divmod` function.
We'll make a copy of `start` and modify it by incrementing the `minute` attribute.

```{code-cell}
end = copy(start)
end.minute = start.minute + 92
end.minute
```

Now `minute` is `132`, which is `2` hours and `12` minutes.
We can use `divmod` to divide by `60` and return the number of whole hours and the number of minutes left over.

```{code-cell}
carry, end.minute = divmod(end.minute, 60)
carry, end.minute
```

Now `minute` is correct, and we can add the hours to `hour`.

```{code-cell}
end.hour += carry
print_time(end)
```

The result is a valid time.
We can do the same thing with `hour` and `second`, and encapsulate the whole process in a function.

```{code-cell}
def increment_time(time, hours, minutes, seconds):
    time.hour += hours
    time.minute += minutes
    time.second += seconds
    
    carry, time.second = divmod(time.second, 60)
    carry, time.minute = divmod(time.minute + carry, 60)
    carry, time.hour = divmod(time.hour + carry, 24)
```

With this version of `increment_time`, `add_time` works correctly, even if the arguments exceed `60`.

```{code-cell}
end = add_time(start, 0, 90, 120)
print_time(end)
```

This section demonstrates a program development plan I call **prototype and patch**.
We started with a simple prototype that worked correctly for the first example.
Then we tested it with more difficult examples -- when we found an error, we modified the program to fix it, like putting a patch on tire with a puncture.

This approach can be effective, especially if you don't yet have a deep understanding of the problem.
But incremental corrections can generate code that is unnecessarily complicated -- since it deals with many special cases -- and unreliable -- since it is hard to know if you have
found all the errors.

+++

## Design-first development

An alternative plan is **design-first development**, which involves more planning before prototyping. In a design-first process, sometimes a high-level insight into the problem makes the programming much easier.

In this case, the insight is that we can think of a `Time` object as a three-digit number in base 60 -- also known as sexagesimal.
The `second` attribute is the "ones column", the `minute` attribute is the "sixties column",
and the `hour` attribute is the "thirty-six hundreds column".
When we wrote `increment_time`, we were effectively doing addition in base 60, which is why we had to carry from one column to the next.

This observation suggests another approach to the whole problem -- we can convert `Time` objects to integers and take advantage of the fact that Python knows how to do integer arithmetic.

Here is a function that converts from a `Time` to an integer.

```{code-cell}
def time_to_int(time):
    minutes = time.hour * 60 + time.minute
    seconds = minutes * 60 + time.second
    return seconds
```

The result is the number of seconds since the beginning of the day.
For example, `01:01:01` is `1` hour, `1` minute and `1` second from the beginning of the day, which is the sum of `3600` seconds, `60` seconds, and `1` second.

```{code-cell}
time = make_time(1, 1, 1)
print_time(time)
time_to_int(time)
```

And here's a function that goes in the other direction -- converting an integer to a `Time` object -- using the `divmod` function.

```{code-cell}
def int_to_time(seconds):
    minute, second = divmod(seconds, 60)
    hour, minute = divmod(minute, 60)
    return make_time(hour, minute, second)
```

We can test it by converting the previous example back to a `Time`.

```{code-cell}
time = int_to_time(3661)
print_time(time)
```

Using these functions, we can write a more concise version of `add_time`.

```{code-cell}
def add_time(time, hours, minutes, seconds):
    duration = make_time(hours, minutes, seconds)
    seconds = time_to_int(time) + time_to_int(duration)
    return int_to_time(seconds)
```

The first line converts the arguments to a `Time` object called `duration`.
The second line converts `time` and `duration` to seconds and adds them.
The third line converts the sum to a `Time` object and returns it.

Here's how it works.

```{code-cell}
start = make_time(9, 40, 0)
end = add_time(start, 1, 32, 0)
print_time(end)
```

In some ways, converting from base 60 to base 10 and back is harder than
just dealing with times. Base conversion is more abstract; our intuition
for dealing with time values is better.

But if we have the insight to treat times as base 60 numbers -- and invest the effort to write the conversion functions `time_to_int` and `int_to_time` -- we get a program that is shorter, easier to read and debug, and more reliable.

It is also easier to add features later. For example, imagine subtracting two `Time` objects to find the duration between them.
The naive approach is to implement subtraction with borrowing.
Using the conversion functions is easier and more likely to be correct.

Ironically, sometimes making a problem harder -- or more general -- makes it easier, because there are fewer special cases and fewer opportunities for error.

+++

### Example

With these `time_to_int` and `int_to_time` methods, we can do time comparisons very easily.  

```{code-cell}
t1 = make_time(11, 12, 0)
t2 = make_time(9, 40, 0)
time_to_int(t1) > time_to_int(t2)
```

We can write a function called `is_after` that takes two `Time` objects and returns `True` if the first time is later in the day than the second, and `False` otherwise.

```{code-cell}
def is_after(t1, t2):
    return time_to_int(t1) > time_to_int(t2)
```

```{code-cell}
is_after(t1,t2)
```

```{code-cell}
is_after(t2,t1)
```

## Methods

+++

So far, we have defined a `Time` class that corresponds to the way people record the time of day, and we defined functions that correspond to the kinds of things people do with times.  We defined a class named `Time` and wrote a function named `print_time` that displays a time of day

```{code-cell}
class Time:
    """Represents the time of day."""

def print_time(time):
    s = f'{time.hour:02d}:{time.minute:02d}:{time.second:02d}'
    print(s)
```

In the definition above, there is no explicit connection between the definition of the `Time` class and the `print_time` function.  It is true that the `print_time` function assumes that `time` parameter is an object that has `hour`, `minute`, and `second` attributes, but the `print_time` function is not part of the `Time` class.

We can make the connection explicit by rewriting a function as a **method**, which is defined inside a class definition.  

+++

To make `print_time` a method, all we have to do is move the function
definition inside the class definition. Notice the change in
indentation.

At the same time, we'll change the name of the parameter from `time` to `self`.
This change is not necessary, but it is conventional for the first parameter of a method to be named `self`.

```{code-cell}
class Time:
    """Represents the time of day."""    

    def print_time(self):
        s = f'{self.hour:02d}:{self.minute:02d}:{self.second:02d}'
        print(s)
```

To call this method, you have to pass a `Time` object as an argument.
Here's the function we'll use to make a `Time` object.

```{code-cell}
def make_time(hour, minute, second):
    time = Time()
    time.hour = hour
    time.minute = minute
    time.second = second
    return time
```

And here's a `Time` instance.

```{code-cell}
start = make_time(9, 40, 0)
```

Now there are two ways to call `print_time`. The first (and less common)
way is to use function syntax.

```{code-cell}
Time.print_time(start)
```

In this version, `Time` is the name of the class, `print_time` is the name of the method, and `start` is passed as a parameter.
The second (and more idiomatic) way is to use method syntax:

```{code-cell}
start.print_time()
```

In this version, `start` is the object the method is invoked on, which is called the **receiver**, based on the analogy that invoking a method is like sending a message to an object.

Regardless of whether you use function syntax or method syntax, the behavior of `print_time` is the same.  
You may have noticed that the method syntax appears to be missing an agrument, `start.print_time()` does not appear to pass an argument.
For methods, the receiver is assigned to the first parameter of any method of the class. 
So in this example, `start` is passed as the first parameter of `print_time(self)` and thus `self` refers to the same object as `start`.

+++

### Another method

Here's the `time_to_int` function from earlier.

```{code-cell}
def time_to_int(time):
    minutes = time.hour * 60 + time.minute
    seconds = minutes * 60 + time.second
    return seconds
```

And here's a version rewritten as a method.

```{code-cell}
%%add_method_to Time

    def time_to_int(self):
        minutes = self.hour * 60 + self.minute
        seconds = minutes * 60 + self.second
        return seconds
```

The first line uses the special command `add_method_to`, which adds a method to a previously-defined class.
This command works in a Jupyter notebook, but it is not part of Python, so it won't work in other environments.
Normally, all methods of a class are inside the class definition, so they get defined at the same time as the class.
But for this book, it is helpful to define one method at a time.

As in the previous example, the method definition is indented and the name of the parameter is `self`.
Other than that, the method is identical to the function.
Here's how we invoke it.

```{code-cell}
start.time_to_int()
```

It is common to say that we "call" a function and "invoke" a method, but they mean the same thing.

+++

### Static methods

As another example, let's consider the `int_to_time` function.
Here's the version from earlier.

```{code-cell}
def int_to_time(seconds):
    minute, second = divmod(seconds, 60)
    hour, minute = divmod(minute, 60)
    return make_time(hour, minute, second)
```

This function takes `seconds` as a parameter and returns a new `Time` object.
If we transform it into a method of the `Time` class, we have to invoke it on a `Time` object.
But if we're trying to create a new `Time` object, what are we supposed to invoke it on?

We can solve this chicken-and-egg problem using a **static method**, which is a method that does not require an instance of the class to be invoked.
Here's how we rewrite this function as a static method.

```{code-cell}
%%add_method_to Time

    def int_to_time(seconds):
        minute, second = divmod(seconds, 60)
        hour, minute = divmod(minute, 60)
        return make_time(hour, minute, second)
```

Because it is a static method, it does not have `self` as a parameter.
To invoke it, we use `Time`, which is the class object.

```{code-cell}
start = Time.int_to_time(34800)
```

The result is a new object that represents 9:40.

```{code-cell}
start.print_time()
```

Now that we have `Time.from_seconds`, we can use it to write `add_time` as a method.
Here's the function from the previous chapter.

```{code-cell}
def add_time(time, hours, minutes, seconds):
    duration = make_time(hours, minutes, seconds)
    seconds = time_to_int(time) + time_to_int(duration)
    return int_to_time(seconds)
```

And here's a version rewritten as a method.

```{code-cell}
%%add_method_to Time

    def add_time(self, hours, minutes, seconds):
        duration = make_time(hours, minutes, seconds)
        seconds = time_to_int(self) + time_to_int(duration)
        return Time.int_to_time(seconds)
```

`add_time` has `self` as a parameter because it is not a static method.
It is an ordinary method -- also called an **instance method**.
To invoke it, we need a `Time` instance.

```{code-cell}
end = start.add_time(1, 32, 0)
print_time(end)
```

### Comparing Time objects

As one more example, let's write `is_after` as a method.
Here's the `is_after` function, which we worked out earlier.

```{code-cell}
def is_after(t1, t2):
    return time_to_int(t1) > time_to_int(t2)
```

And here it is as a method.

```{code-cell}
%%add_method_to Time

    def is_after(self, other):
        return self.time_to_int() > other.time_to_int()
```

Because we're comparing two objects, and the first parameter is `self`, we'll call the second parameter `other`.
To use this method, we have to invoke it on one object and pass the
other as an argument.

```{code-cell}
end.is_after(start)
```

One nice thing about this syntax is that it almost reads like a question,
"`end` is after `start`?"

+++

## Dunder Methods

+++

A **dunder method** (short for "double underscore" method) is a special method in Python that has double underscores at the beginning and end of its name, for example `__str__`.  Officially, Python calls them **special methods**, but I just like the word dunder.
Dunder methods allow you to make your classes behave more like standard Python types by defining the behaviour of your class when used with Python's built-in functions and operators. 
For example, we wrote a method called `add_time` which adds two times together.  Woudn't it be nice to be able to simply write `end = start + duration`?  The `__add__` dunder method will allow us to do that.

+++

### The `__str__` method

+++

Remeber what happened when we used the built-in `print` method on a `Time` object?  It printed that the object is a `Time` object at some memory location.  

```{code-cell}
print(end)
```

If an object has a method named `__str__`, Python uses that method to convert the object to a string.

For example, here is a `__str__` method for a time object.

```{code-cell}
%%add_method_to Time

    def __str__(self):
        s = f'{self.hour:02d}:{self.minute:02d}:{self.second:02d}'
        return s
```

This method is similar to `print_time`, from the previous chapter, except that it returns the string rather than printing it.

You can invoke this method in the usual way.

```{code-cell}
end.__str__()
```

But Python can also invoke it for you.
If you use the built-in function `str` to convert a `Time` object to a string, Python uses the `__str__` method in the `Time` class.

```{code-cell}
str(end)
```

And it does the same if you print a `Time` object.

```{code-cell}
print(end)
```

So now we can use our objects in a `print` call.

+++

### The `__init__` method

The most special of the dunder methods is `__init__`, so-called because it initializes the attributes of a new object.
An `__init__` method for the `Time` class might look like this:

```{code-cell}
%%add_method_to Time

    def __init__(self, hour=0, minute=0, second=0):
        self.hour = hour
        self.minute = minute
        self.second = second
```

Now when we instantiate a `Time` object, Python invokes `__init__`, and passes along the arguments.
So we can create an object and initialize the attributes at the same time.

```{code-cell}
time = Time(9, 40, 0)
print(time)
```

In this example, the parameters are optional because of the `=0` after each of the arguments, so if you call `Time` with no arguments,
you get the default values.

```{code-cell}
time = Time()
print(time)
```

If you provide one argument, it overrides `hour`:

```{code-cell}
time = Time(9)
print(time)
```

If you provide two arguments, they override `hour` and `minute`.

```{code-cell}
time = Time(9, 45)
print(time)
```

And if you provide three arguments, they override all three default
values.

When I write a new class, I almost always start by writing `__init__`, which makes it easier to create objects, and `__str__`, which is useful for debugging.

+++

### The `__int__` method

+++

The built-in `int()` function to cast strings and floats to ints.

```{code-cell}
int(4.2)
```

```{code-cell}
int('42')
```

We can define an `__int__` dunder method to convert `Time` objects to integers.

```{code-cell}
%%add_method_to Time
    def __int__(self):
        return self.time_to_int()
```

```{code-cell}
time = Time(0, 1, 30)
int(time)
```

### The `__add__` method

Some dunder methods specify the behavior of
operators on programmer-defined types.  This is called **operator overloading**.

For example, if you define a
method named `__add__` for the `Time` class, you can use the `+`
operator on Time objects.

Here is an `__add__` method.

```{code-cell}
%%add_method_to Time

    def __add__(self, other):
        seconds = self.time_to_int() + other.time_to_int()
        return Time.int_to_time(seconds)
```

We can use it like this.

```{code-cell}
duration = Time(1, 32)
end = start + duration
print(end)
```

There is a lot happening when we run these three lines of code:

* When we instantiate a `Time` object, the `__init__` method is invoked.

* When we use the `+` operator with a `Time` object, its `__add__` method is invoked.

* And when we print a `Time` object, its `__str__` method is invoked.

For every operator, like `+`, there is a corresponding dunder method, like `__add__`.  

+++

### Operator Overloading Dunder Methods

Here is a list of some common operators that can be overloaded and their dunder methods.

+++

| Operator | Dunder |
|:-----------:|----------|
| + | `__add__` | 
| - | `__sub__` | 
| * | `__mul__` | 
| / | `__truediv__` | 
| // | `__floordiv__` | 
| % | `__mod__` | 
| == | `__eq__` | 
| != | `__nq__` | 
| < | `__lt__` | 
| > | `__gt__` | 

+++

For example, we can define a `__gt__` method to use `<` instread of our `is_after` method.

```{code-cell}
%%add_method_to Time

    def __gt__(self, other):
        return self.time_to_int() > other.time_to_int()
```

Now we can use the `<` operator with `Time` objects

```{code-cell}
t1 = Time(11, 12)
t2 = Time(9, 40)
t1 > t2
```

And we can define an `__eq__` method to check if two `Time` objects are equal.

```{code-cell}
%%add_method_to Time

    def __eq__(self, other):
        return self.time_to_int() == other.time_to_int()
```

Now we can use the `==` operator with `Time` objects

```{code-cell}
t1 == t2
```

## Putting it all together

+++

This workbook uses the `%%add_method_to` 'magic' command to make it more readable, but this is not how a programmer would write a class.  To show you how the `Time` class would typically be written, here it is with all the methods we defined along the way.

```{code-cell}
class Time:
    """Represents the time of day."""

    # Constructor (called when we create a new Time object)
    def __init__(self, hour=0, minute=0, second=0):
        self.hour = hour
        self.minute = minute
        self.second = second

    # String representation (called when we print a Time object)
    def __str__(self):
        return f'{self.hour:02d}:{self.minute:02d}:{self.second:02d}'

    # Instance methods (have access to self)
    def time_to_int(self):
        minutes = self.hour * 60 + self.minute
        seconds = minutes * 60 + self.second
        return seconds

    def add_time(self, hours, minutes, seconds):
        duration = Time(hours, minutes, seconds)
        secs = self.time_to_int() + duration.time_to_int()
        return Time.int_to_time(secs)

    def is_after(self, other):
        return self.time_to_int() > other.time_to_int()

    # Static methods (do not have access to self)
    def int_to_time(seconds):
        minute, second = divmod(seconds, 60)
        hour, minute = divmod(minute, 60)
        return Time(hour, minute, second)


    # Operator overloading methods (dunder methods)
    def __add__(self, other):
        secs = self.time_to_int() + other.time_to_int()
        return Time.int_to_time(secs)

    def __gt__(self, other):
        return self.time_to_int() > other.time_to_int()

    def __eq__(self, other):
        return self.time_to_int() == other.time_to_int()
    
    def __int__(self):
        return self.time_to_int()
```

Construct a few Time objects and print them

```{code-cell}
morning = Time(8, 30)      # 08:30:00
noon    = Time(12)         # 12:00:00
evening = Time(18, 45)     # 18:45:00

print(f"Morning: {morning}")
print(f"Noon:   {noon}")
print(f"Evening: {evening}")
```

Add a duration to a time (using `__add__`)

```{code-cell}
duration = Time(2, 15)     # 2 h 15 m
later = morning + duration
print(f"Morning + duration: {later}")

later2 = morning.add_time(3, 0, 0)   # three‐hour duration
print(f"Morning + 3 h: {later2}")
```

Make some comparisons with overloaded operators

```{code-cell}
print(f"Is evening after noon? {evening > noon}")
print(f"Is morning equal to noon? {morning == noon}")
```

Use a static method to build a Time from a number of seconds

```{code-cell}
midnight = Time.int_to_time(0)
one_hour = Time.int_to_time(3600)
print(f"Midnight: {midnight}, 3600 seconds later: {one_hour}")
```

Convert a Time object to an integer number of seconds

```{code-cell}
print(f"Seconds in one hour: {int(one_hour)}")
```

## Debugging

Python provides several built-in functions that are useful for testing and debugging programs that work with objects.
For example, if you are not sure what type an object is, you can ask.

```{code-cell}
type(start)
```

You can also use `isinstance` to check whether an object is an instance of a particular class.

```{code-cell}
isinstance(end, Time)
```

If you are not sure whether an object has a particular attribute, you
can use the built-in function `hasattr`.

```{code-cell}
hasattr(start, 'hour')
```

To get all of the attributes, and their values, in a dictionary, you can use `vars`.

```{code-cell}
vars(start)
```

A `Time` object is valid if the values of `minute` and `second` are between `0` and `60` -- including `0` but not `60` -- and if `hour` is positive.
Also, `hour` and `minute` should be integer values, but we might allow `second` to have a fraction part.
Requirements like these are called **invariants** because they should always be true.
To put it a different way, if they are not true, something has gone wrong.

Writing code to check invariants can help detect errors and find their causes.
For example, you might have a method like `is_valid` that takes a Time object and returns `False` if it violates an invariant.

```{code-cell}
%%add_method_to Time

    def is_valid(self):
        if self.hour < 0 or self.minute < 0 or self.second < 0:
            return False
        if self.minute >= 60 or self.second >= 60:
            return False
        if not isinstance(self.hour, int):
            return False
        if not isinstance(self.minute, int):
            return False
        return True
```

Then, at the beginning of each method you can check the arguments to make sure they are valid.

```{code-cell}
%%add_method_to Time

    def is_after(self, other):
        assert self.is_valid(), 'self is not a valid Time'
        assert other.is_valid(), 'self is not a valid Time'
        return self.time_to_int() > other.time_to_int()
```

The `assert` statement evaluates the expression that follows. If the result is `True`, it does nothing; if the result is `False`, it causes an `AssertionError`.
Here's an example.

```{code-cell}
duration = Time(minute=132)
print(duration)
```

```{code-cell}
%%expect AssertionError

start.is_after(duration)
```

`assert` statements used for validation are useful because they distinguish code that deals with normal conditions from code that checks for errors.

+++

## Glossary

**object-oriented programming:**
A style of programming that uses objects to organize code and data.

**object-oriented language:**
A language that provides features to support object-oriented programming, notably user-defined types.

**class:**
 A programmer-defined type. A class definition creates a new class object.

**class object:**
An object that represents a class -- it is the result of a class definition.

**instantiation:**
The process of creating an object that belongs to a class.

**instance:**
 An object that belongs to a class.

**attribute:**
 A variable associated with an object, also called an instance variable.

**object diagram:**
A graphical representation of an object, its attributes, and their values.

**format specifier:**
In an f-string, a format specifier determines how a value is converted to a string.

**pure function:**
A function that does not modify its parameters or have any effect other than returning a value.

**functional programming style:**
A way of programming that uses pure functions whenever possible.

**prototype and patch:**
A way of developing programs by starting with a rough draft and gradually adding features and fixing bugs.

**design-first development:**
A way of developing programs with more careful planning that prototype and patch.

**method:**
A function that is defined inside a class definition and is invoked on instances of that class.

**receiver:**
The object a method is invoked on.

**static method:**
A method that can be invoked without an object as receiver.

**instance method:**
A method that must be invoked with an object as receiver.

**dunder (or special) method:**
A method that changes the way built-in operators and some functions work with an object.

**operator overloading:**
The process of using dunder methods to change the way operators with with user-defined types.

**invariant:**
 A condition that should always be true during the execution of a program.

+++

## Ask a virtual assistant

There is a lot of new vocabulary in this chapter.
A conversation with a virtual assistant can help solidify your understanding.
Consider asking:

* "What is the difference between a class and a type?"

* "What is the difference between an object and an instance?"

* "What is the difference between a variable and an attribute?"

* "What are the pros and cons of pure functions compared to impure functions?"

* "What format specifiers can be used in a Python f-string?"

* "What's the difference between an instance method and a static method?"

* "Why are static methods called static?"

Because we are just getting started with object oriented programming, the code in this chapter is not idiomatic -- it is not the kind of code experienced programmers write.  Responses from a virtual assistant might use syntax that we have not covered yet.  If so, either ask it to explain the syntax so that you understand it, or ask it for version that exclude the syntax that you don't understand.  

+++

## Exercises

```{code-cell}
# This cell tells Jupyter to provide detailed debugging information
# when a runtime error occurs. Run it before working on the exercises.

%xmode Verbose
```

### Exercise

Write a function called `subtract_time` that takes two `Time` objects and returns the interval between them in seconds -- assuming that they are two times during the same day.

+++

Here's an outline of the function to get you started.

```{code-cell}
def subtract_time(t1, t2):
    """Compute the difference between two times in seconds."""
    return None # replace with your code

assert subtract_time(make_time(3, 2, 1), make_time(3, 2, 0)) == 1
assert subtract_time(make_time(3, 2, 1), make_time(3, 0, 0)) == 121
assert subtract_time(make_time(11, 12, 0), make_time(9, 40, 0)) == 5520
```

```{code-cell}

```

### Exercise

Throughout this lesson, we have written a `Time` class.  Practice writing classes by writing a `Date` class that represents a date.

1. Write a definition for a `Date` class that represents a date -- that is, a year, month, and day of the month.  Remember that attributes should be defined in the `__init__` method that takes `year`, `month`, and `day` as parameters and assigns those parameters to attributes. Create an object that represents June 22, 1933.

3. Write an `__str__` method that uses an f-string to format the attributes and returns the result. If you test it with the `Date` you created, the result should be `1933-06-22`.

4. Write an `__eq__` method that checks if `Date` objects are equal.  Hint: You might find it useful write a method called `to_tuple` that returns a tuple that contains the attributes of a `Date` object in year-month-day order.

5. Write a method called `is_after` that takes two `Date` objects and returns `True` if the first comes after the second. Create a second object that represents September 17, 1933, and check whether it comes after the first object.

6. Write a `__gt__` method that compares `Date` objects, where 'greater than' means 'later than' (or after).

```{code-cell}

```

You can use these examples to test your solution.

```{code-cell}
birthday1 = Date(1933, 6, 22)
print(birthday1)
```

```{code-cell}
birthday2 = Date(1933, 9, 17)
print(birthday2)
```

```{code-cell}
birthday1.is_after(birthday2)  # should be False
```

```{code-cell}
birthday2.is_after(birthday1)  # should be True
```

[Think Python: 3rd Edition](https://allendowney.github.io/ThinkPython/index.html)

Copyright 2024 [Allen B. Downey](https://allendowney.com).  Modified by Andrew Hamilton (2026)

Code license: [MIT License](https://mit-license.org/)

Text license: [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-nc-sa/4.0/)
