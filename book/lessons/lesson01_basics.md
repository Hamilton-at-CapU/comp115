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

import thinkpython

print('Lesson is ready.')
```

# The Basics

We will start with the most basic elements of programming and work our way up.  In this lesson, we'll see how Python represents numbers, letters, and words, and how to perform arithmetic operations and simple repetitions.

You will also start to learn the vocabulary of programming, including terms like **operator**, **expression**, **value**, and **type**.
This vocabulary is important -- you will need it to understand the rest of the lessons, to communicate with other programmers, and to use and understand AI assistants.

+++

## Formal and natural languages

+++

**Natural languages** are the languages people speak, like English, Spanish, and French. They were not designed by people; they evolved naturally.

**Formal languages** are languages that are designed by people for specific applications.
For example, the notation that mathematicians use is a formal language that is particularly good at denoting relationships among numbers and symbols.
Similarly, programming languages are formal languages designed to express computations.

+++

Although formal and natural languages have some features in
common, there are important differences:

* *Ambiguity*: Natural languages are full of ambiguity, which people deal with by
    using contextual clues and other information. Formal languages are
    designed to be nearly or completely unambiguous, which means that
    any program has exactly one meaning, regardless of context.

* *Redundancy*: In order to make up for ambiguity and reduce misunderstandings,
    natural languages use redundancy. As a result, they are
    often verbose. Formal languages are less redundant and more concise.

* *Literalness*: Natural languages are full of idiom and metaphor. Formal languages mean exactly what they say.

+++

Because we all grow up speaking natural languages, it is sometimes hard to adjust to formal languages.
Formal languages are denser than natural languages, so they take longer to read.
Also, structure matters, so it is not always best to read from top to bottom, left to right.
Finally, the details matter. Small errors in spelling and
punctuation, which you can get away with in natural languages, can make
a big difference in a formal language.  As you learn Python, remember that it is a formal language.

+++

## Types and Variables

+++

### Types
When writing in a formal language, specificity helps remove ambiguity.  Think about 42.  Do you 
mean the integer 42?  Do you mean the real number 42.0? Do you mean the words 'forty two'?  In programming, 
a kind of value is called a **type**. Every value has a type.  So, each of these 42s has a different type:

* `42` is an **integer** number (no fractional value or decimal point),

* `42.0` is a **floating-point** number (with a decimal point), and

* `'forty two'` is a **string** (of characters).


Python provides a **function** called `type` that tells you the type of any value. 

We will discuss what a "function" is later, for now just think of it as a instruction telling Python to do something.  In many IDEs, hovering your cursor over a function makes a pop-up window that shows information about the function.  On this course website there is no pop-up, but you can ask an AI assistant or look the function up in the [Python documentation](https://docs.python.org/3/library/functions.html).

Using the `type` function we can see that the type of `42` is `int` (ie. integer).

```{code-cell}
type(42)
```

The type of a `42.0` is `float` (ie. floating-point).

```{code-cell}
type(42.0)
```

And the type of `forty two` is `str` (ie. string).

```{code-cell}
type('forty two')
```

We can also use the `int`, `float`, and `str` functions to convert between types. Converting from one type to another is called **casting**.
For example, `int` can take a floating-point number and convert it to an integer (always rounding down).

```{code-cell}
int(42.9)
```

And `float` can convert an integer to a floating-point value.

```{code-cell}
float(42)
```

Now, here's something that can be confusing.
What do you get if you put a sequence of digits in quotes?

```{code-cell}
'42'
```

It looks like a number, but it is actually a string.  Python (like most programming languages) distinguishes between the character representation of a digit and the numerical representation of a digit, so `'42'` is the characters `4` and `2`, while `42` is the number forty-two.  When enclosed in quotations, Python interprets digits as their character (ie., string) representation. 

```{code-cell}
type('42')
```

If you try to use it like a number, by applying a mathematical operation like dividing by 3, you might get an error.

```{code-cell}
%%expect TypeError

'126' / 3
```

This example generates a `TypeError`, which means that the values in the expression have the wrong type.
The error message indicates that the `/` operation does not support these types (`str` and `int`).

*NOTE: The previous cell uses `%%expect`, which means we expect the code in this cell to produce an error.  You are not expected to learn or use these `%%expect` commands, they are just helpful for the website functionality.*

If you have a string that contains digits, you can use `int` to convert it to an integer.

```{code-cell}
int('126') / 3
```

If you have a string that contains digits and a decimal point, you can use `float` to convert it to a floating-point number.

```{code-cell}
float('12.6')
```

When you write a large integer, you might be tempted to use commas
between groups of digits, as in `1,000,000`.
This is a legal expression in Python, but the result is not an integer.

```{code-cell}
1,000,000
```

Python interprets `1,000,000` as a comma-separated sequence of integers.
We'll learn more about this kind of sequence later.

You can use underscores to make large numbers easier to read.

```{code-cell}
1_000_000
```

Python has more than just `int`, `float`, and `str` types.  We will see many more, but this is enough for now.

+++

### Variables

A **variable** is a name that refers to a value.
To create a variable, we write an **assignment statement** like this.

```{code-cell}
n = 17
```

An assignment statement has three parts: the name of the variable on the left, the equals operator, `=`, and a value on the right.
In the above example, the value is an integer.
In the following example, the value is a floating-point number.

```{code-cell}
pi = 3.141592653589793
```

And this example, the value is a string.

```{code-cell}
message = 'And now for something completely different'
```

When you run an assignment statement, there is no output.
Python creates the variable and gives it a value, but the assignment statement has no visible effect.
However, after creating a variable, we can display the value of the variable like this:

```{code-cell}
message
```

You can also use a variable as part of an expression with arithmetic operators.

```{code-cell}
n + 25
```

```{code-cell}
2 * pi
```

And you can use a variable when you call a function.  Here are two common Python functions, `round` and `len`.  You can probably guess what they do.

```{code-cell}
round(pi)
```

```{code-cell}
len(message)
```


+++

### State diagrams

A common way to represent variables on paper is to write the name with an arrow pointing to its value.
This kind of figure is called a **state diagram** because it shows what state each of the variables is in (think of it as the variable's state of mind).
Here is a state diagram for the three variables we just created.

```
n       ──>  17
pi      ──>  3.141592653589793
message ──>  'And now for something completely different'
```

We will use state diagrams throughout the course to show what variables currently refer to. Note that the arrow is not an equal sign. In a math problem, setting a variable equal to a value, like `x = 4`, means that `x` will have value `4` throughout the entire problem. In a computer program, the value of a variable can change throughout the execution of the program. The value of variables are not fixed throughout the program.

+++

### Variable Names

Variable names can be as long as you like.
They can contain both letters and numbers, but they can't begin with a number.
It is legal to use uppercase letters, but it is conventional to use only lower case for variable names.

The only punctuation that can appear in a variable name is the underscore character, `_`.
It is often used in names with multiple words, such as `your_name` or `airspeed_of_unladen_swallow`.

If you give a variable an illegal name, you get a syntax error.
The name `million!` is illegal because it contains punctuation.

```{code-cell}
%%expect SyntaxError

million! = 1000000
```

`76trombones` is illegal because it starts with a number.

```{code-cell}
%%expect SyntaxError

76trombones = 'big parade'
```

`class` is also illegal, but it might not be obvious why.

```{code-cell}
%%expect SyntaxError

class = 'Self-Defence Against Fresh Fruit'
```

It turns out that `class` is a **keyword**, which is a special word used to specify the structure of a program.
Keywords can't be used as variable names.
Here are a few of Python's keywords; you will meet most of them in this course.

```
and     break  class  continue  def    elif   else   False  for    if     
import  in     is     None      not    or     pass   return True   while
```

You don't have to memorize this list. In most editors, keywords are shown in a different colour; if you try to use one as a variable name, you'll know.

+++

### Expressions and Statements

So far we have seen two kinds of code:

* An **expression**, like `n + 25`, is a combination of values, variables, operators and function calls. It has a value.

* A **statement**, like `n = 17`, is a unit of code that does something but doesn't have a value. An assignment statement creates a variable and gives it a value.

Running a statement is called **executing** it. When Python executes a statement, it does whatever the statement says. In general, statements don't have values.

+++

## Arithmetic Operators and Functions

+++

An **arithmetic operator** is a symbol that represents an arithmetic computation. For example, the plus sign, `+`, performs addition.

```{code-cell}
30 + 12
```

The minus sign, `-`, is the operator that performs subtraction.

```{code-cell}
43 - 1
```

The asterisk, `*`,  performs multiplication.

```{code-cell}
6 * 7
```

And the forward slash, `/`, performs division:

```{code-cell}
84 / 2
```

If you add, subtract, or multiply two integers, the result is an integer - as you can see from the first three examples above. But did you notice that the result of the division is `42.0` rather than `42`. That's because the division operator always returns a floating in Python.

A collection of operators and numbers is called an **expression**.
An expression can contain any number of operators and numbers.
For example, here's an expression that contains two operators.

```{code-cell}
6 + 6 ** 2
```

Notice that exponentiation happens before addition.
Python follows the order of operations you might have learned in math class: exponentiation comes before multiplication and division, which come before addition and subtraction.

In the following example, multiplication happens before addition.

```{code-cell}
12 + 5 * 6
```

To make addition happen first, you can use parentheses.

```{code-cell}
(12 + 5) * 6
```

Every expression has a **value**.
For example, the expression `6 * 7` has the value `42`.
+++

### Integer Division

+++

Python provides another operator, `//`, that performs **integer division**.
The result of integer division is always an integer.

```{code-cell}
84 // 2
```

Integer division is also called "floor division" because it always rounds down (toward the "floor").

```{code-cell}
85 // 2
```

Here is an example of how integer division can be useful in time calculations.  We don't normally write hours with decimal points, so we often want the number of hours in some number of minutes - without the remainder.

The first line below, `minutes = 205`, assigns the value `205` the variable `minutes`. The second line assigns the result of the expression `minutes // 60` to the variable `hours`.

```{code-cell}
minutes = 205
hours = minutes // 60
hours
```

To get the remainder, you could subtract off one hour in minutes:

```{code-cell}
remainder = minutes - hours * 60
remainder
```

+++

### Modulo Operator

+++

Another way to calculate the 'remainder' is the **modulo operator**, `%`, which divides two numbers and returns the remainder.

```{code-cell}
remainder = minutes % 60
remainder
```

For example, `7 / 3` has a quotient of `2` with a remainder of `1`, so `7%3` is `1`.
```{code-cell}
7%3
```

The modulo operator is sometimes called the **modulus** or **remainder** operator.

The modulo operator is more useful than it might seem.
For example, it can check whether one number is divisible by another -- if `x % y` is zero, then `x` is divisible by `y`.

It can also extract the rightmost digit or digits from a number.
For example, `x % 10` yields the rightmost digit of `x` (in base 10).
Similarly, `x % 100` yields the last two digits.

```{code-cell}
x = 123
x % 10
```

```{code-cell}
x % 100
```

Finally, the modulus operator can do "clock arithmetic".
For example, if an event starts at 11 AM and lasts three hours, we can use the modulus operator to figure out what time it ends.

```{code-cell}
start = 11
duration = 3
end = (start + duration) % 12
end
```

The event would end at 2 PM.

+++

### Exponents

+++

Finally, the operator `**` performs exponentiation; that is, it raises a
number to a power:

```{code-cell}
7 ** 2
```

In some other languages, the caret, `^`, is used for exponentiation, but in Python
it is a bitwise operator called XOR.
If you are not familiar with bitwise operators, the result might be unexpected:

```{code-cell}
7 ^ 2
```

I won't cover bitwise operators in this course, but you can read about
them at <http://wiki.python.org/moin/BitwiseOperators>.


+++

### Arithmetic Functions

+++

In addition to the arithmetic operators, Python provides a few functions that work with numbers.

The `abs` function computes the absolute value of a number.
For a positive number, the absolute value is the number itself.

```{code-cell}
abs(42)
```

For a negative number, the absolute value is positive.

```{code-cell}
abs(-42)
```

The `round` function takes a floating-point number and rounds it off to the nearest integer.

```{code-cell}
round(42.4)
```

```{code-cell}
round(42.6)
```

The `round` function can also take an additional integer parameter.  Can you see what does?

```{code-cell}
round(3.141592653589793, 2)
```

These functions are **built-in** functions - they are built into the Python language. There are many more arithmetic functions available in the math module that we will discuss later. 

When we use a function like this, we say we're **calling** the function.
An expression that calls a function is a **function call**.

When you call a function, you need parentheses.
If you leave them out, you get an error message.

```{code-cell}
%%% expect SyntaxError

abs 42
```

You can ignore the first line of this error message; it doesn't contain any information we need to understand right now.
The second line shows the code with the error, with a caret (`^`) beneath it indicating where the error was found.

The last line indicates a **syntax error**, meaning something is wrong with the structure of the expression.
In this example, the problem is that a function call requires parentheses.

Let's see what happens if you leave out the parentheses *and* the value.

```{code-cell}
abs
```

A function name by itself is a legal expression with a value.
When it's displayed, the value indicates that `abs` is a function and includes additional information I'll explain later.

+++






When we use a function like this, we say we're **calling** the function.
An expression that calls a function is a **function call**.

When you call a function, you need parentheses.
If you leave them out, you get an error message.





## The `import` Statement

In order to use some Python features, you have to **import** them.
For example, the following statement imports the `math` module.

```{code-cell}
import math
```

A **module** is a collection of variables and functions.
The math module provides a variable called `pi` that contains the value of the mathematical constant $\pi$.
We can display its value like this.

```{code-cell}
math.pi
```

To use a variable in a module, you have to use the **dot operator** (`.`) between the name of the module and the name of the variable.

The math module also contains functions.
For example, `sqrt` computes square roots.

```{code-cell}
math.sqrt(25)
```

And `pow` raises one number to the power of a second number.

```{code-cell}
math.pow(5, 2)
```

At this point we've seen two ways to raise a number to a power: we can use the `math.pow` function or the exponentiation operator, `**`.
Either one is fine, but the operator is used more often than the function.

The full list of variables and functions available in the math module is in the [Python documentation](https://docs.python.org/3/library/math.html). An AI Assistant (or simply Google) will also give you the content of any Python module. 

+++

## The `print` function

When you run code in a cell, Python shows the value of the *last* expression in the cell.

```{code-cell}
n + 1
n + 2
```

To display more than one value, you can use the `print` function.

```{code-cell}
print(n + 1)
print(n + 2)
```

`print` also works with strings, and it leaves out the quotation marks.

```{code-cell}
print('The value of pi is approximately')
print(pi)
```

You can also give `print` several values, separated by commas, and it puts a space between them.

```{code-cell}
print('The value of pi is approximately', pi)
```

When you call a function, the expression in parentheses is called an **argument**.
Normally we would say that a function "takes" an argument.
For example, `abs` takes one argument, the number we want the absolute value of.

Some functions take more than one argument.
For example, `math.pow` takes two: the base and the exponent.
And some functions can take a variable number of arguments.
For example, `print` can take any number of arguments.

```{code-cell}
print('Any', 'number', 'of', 'arguments')
```

Some arguments are optional.
For example, `round` can take a second argument, which is the number of decimal places to round off to.

```{code-cell}
round(math.pi, 3)
```

If you call a function and provide too many arguments, that's a `TypeError`.

```{code-cell}
%%expect TypeError

float('123.0', 2)
```

+++

## Strings

+++

In addition to numbers, Python can also represent sequences of letters, which are called **strings** because the letters are strung together like beads on a necklace.
To write a string, we can put a sequence of letters inside straight quotation marks.

```{code-cell}
'Hello'
```

You can also use double quotation marks.

```{code-cell}
"world"
```

Double quotes make it easy to write a string that contains an apostrophe, which is the same symbol as a straight quote.

```{code-cell}
"it's a small "
```

Strings can also contain spaces, punctuation, and digits.

```{code-cell}
'Well, '
```

The `+` operator works with strings; it joins two strings into a single string, which is called **concatenation**

```{code-cell}
'Well, ' + "it's a small " + 'world.'
```

The `*` operator also works with strings; it repeats a string.

```{code-cell}
'Spam, ' * 4
```

The other arithmetic operators don't work with strings.

Python provides a function called `len` that computes a string's length.

```{code-cell}
len('Spam')
```

Notice that `len` counts the letters between the quotes, not the quotes themselves.

When you create a string, use straight quotes.
The back quote, also known as a backtick, causes a syntax error.

```{code-cell}
%%expect SyntaxError

`Hello`
```

Smart quotes, also known as curly quotes, are also illegal.

```{code-cell}
%%expect SyntaxError

‘Hello’
```


### f-strings

We often want to build a string that contains the values of some variables.
The easiest way is an **f-string** (short for "formatted string"): put the letter `f` in front of the opening quotation mark, then write expressions inside curly braces, `{}`.
Python replaces each expression in braces with its value.

```{code-cell}
f'The value of n is {n}'
```

The expression in braces can be any expression, not just a variable.

```{code-cell}
f'Twice pi is {2 * pi} and the message has {len(message)} characters.'
```

f-strings are very handy with `print`, and you will see them in almost every lesson from now on.

```{code-cell}
minutes = 205
print(f'{minutes} minutes is {minutes // 60} hours and {minutes % 60} minutes.')
```


## The `input` function

So far, every value in our programs has been written into the code.
Often we want the person using the program, called the **user**, to provide a value instead.
Python has a built-in function called `input` that stops the program and waits for the user to type something.
When the user presses *Enter* (or *Return*), the program continues, and the value of the function call is whatever the user typed.

*NOTE: Python on this website can't stop and wait for you to type, so `input` gives an error message here. The examples in this section are for reading, and they show what you would see if you ran them. To run them yourself, copy them into a [new Colab notebook](https://colab.research.google.com/#create=true) or an editor on your own computer.*

To use what the user types later in the program, assign it to a variable.

```python
name = input('What is your name? ')
print(f'Hello, {name}!')
```

The argument, `'What is your name? '`, is called a **prompt**. Python displays it to tell the user what to type.
The space at the end of the prompt keeps the user's answer from being squished up against the question mark.
If the user types `Arthur` and presses *Enter*, this is what appears:

```
What is your name? Arthur
Hello, Arthur!
```

The prompt is optional, but without one the program just stops and waits, and the user might not know what to do.

+++

### Numbers from `input`

The `input` function always gives you a string, even if the user types a number.
This program tries to work out how old the user will be next year.

```python
age = input('How old are you? ')
print(age + 1)
```

If the user types `19`, then `age` is the string `'19'`, not the integer `19`.
Python can't add a string and an integer, so the result is a `TypeError`.

```
How old are you? 19
TypeError: can only concatenate str (not "int") to str
```

To fix it, use `int` to cast the string to an integer before doing any arithmetic.

```python
age = int(input('How old are you? '))
print(f'Next year you will be {age + 1}.')
```

```
How old are you? 19
Next year you will be 20.
```

The first line has one function call inside another. Python runs the inner one first: `input` gets the string `'19'`, then `int` converts it to `19`, and then the result is assigned to `age`.

If the number might have a decimal point, use `float` instead of `int`.

```python
km = float(input('Distance in kilometers: '))
print(f'That is {round(km / 1.61, 1)} miles.')
```

```
Distance in kilometers: 12.5
That is 7.8 miles.
```

If the user types something that isn't a number, like `twelve`, then `int` and `float` can't convert it and you get a `ValueError`.
We'll come back to `input`, and to checking values before we use them, in Lesson 3.

+++

## Lists

+++

So far, each value we've used has been a single number or a single string.
A **list** is a value that holds a sequence of other values, called its **elements**.
To make a list, put the elements in square brackets, separated by commas.
Here is a list of three integers.

```{code-cell}
[10, 20, 30]
```

The elements of a list can be any type, and they don't have to be the same type.
This list contains a string, a floating-point number, and an integer.

```{code-cell}
['spam', 2.5, 42]
```

A list is a new type of value, and its type is `list`.

```{code-cell}
type([10, 20, 30])
```

Like any other value, a list can be given a name.
The `len` function tells you how many elements a list has.

```{code-cell}
cheeses = ['Cheddar', 'Edam', 'Gouda']
len(cheeses)
```

To get one element out of a list, put its position in square brackets after the list.
The position is called an **index**, and, in Python, counting starts at `0`.
So the first element has index `0` and the second has index `1`.

```{code-cell}
cheeses[0]
```

```{code-cell}
cheeses[1]
```

Since counting starts at `0`, the last element of a list with three elements has index `2`.
If you ask for an index that doesn't exist, you get an `IndexError`.

```{code-cell}
%%expect IndexError

cheeses[3]
```

You can also change an element by assigning a new value to it.

```{code-cell}
cheeses[0] = 'Brie'
cheeses
```

We'll learn much more about lists in later lessons.

+++

## Loops

+++

To run code multiple times, we can use a `for` statement.  Here's a simple example.

```{code-cell}
for cheese in ['Cheddar', 'Edam', 'Gouda']:
  print(cheese)
```

The first line is a **header** that ends with a colon.
The second line is the **body**, which has to be indented.

The header starts with the keyword `for`, a new variable named `cheese`, and another keyword, `in`.
Each time through the loop, `cheese` refers to the next element.

When this `for` statement runs, it assigns the first value from `['Cheddar', 'Edam', 'Gouda']` to `cheese` and then runs the `print` function in the body, which displays `Cheddar`. When it reaches the end of the body, it loops back to the header (hence the name **loop**). The second time through the loop, it assigns the next value from `['Cheddar', 'Edam', 'Gouda']` to `cheese`, and runs the body which now prints `Edam`.The next iteration prints `Gouda`. Because that's the last value in the list, the loop ends.

It is common to make a loop that simply counts from `0` to some value. The `range` function creates a sequence of integers from `0` to the argument of the function. So,

```{code-cell}
for i in range(3):
  print(i)
```
prints `0`, `1`, `2`.  Note that `range(3)` creates a list of `3` consecutive integers starting from `0`.It does not contain the integer `3` because in programming we usually start counting from `0`.  This takes some time for beginner programmers to get used to.



+++

## Comments

As programs get bigger, it is a good idea to add notes that explain in plain language what the program is doing.
These notes are called **comments**, and they start with the `#` symbol.
Everything from the `#` to the end of the line is ignored by Python.

```{code-cell}
# number of seconds in 42:42
seconds = 42 * 60 + 42
```

A comment can also go at the end of a line.

```{code-cell}
miles = 10 / 1.61     # 10 kilometers in miles
```

Good comments explain *why* the code does something, or what a variable means; the code itself already says *what* it does.

+++

## Debugging

+++

Programmers make mistakes. For whimsical reasons, programming errors are called **bugs** and the process of tracking them down is called **debugging**. Programming, and especially debugging, sometimes brings out strong emotions. If you are struggling with a difficult bug, you might feel angry, sad, or embarrassed.  Preparing for these reactions might help you deal with them. Or maybe purchase an extra laptop for when your frustrations get the better of you and you decide to toss your laptop out the window.  

Learning to debug can be frustrating, but it is a valuable skill that is useful for many activities beyond programming. At the end of each lesson, there is a section like this one with debugging suggestions. Hopefully they help!

+++

### Kinds of Errors

We have seen several error messages in this lesson: a `SyntaxError` when we left the parentheses off `abs 42`, a `TypeError` when we tried to divide a string by an integer, and an `IndexError` when we asked for an element that isn't in a list.  Broadly speaking, there are three different kinds of errors:

1. **Syntax Errors**
Syntax errors happen when your code violates Python's grammatical rules. The program will not run until you fix them.  These errors produce Python error messages, like the `SyntaxError` we got from `abs 42` or from an illegal variable name like `76trombones`.

2. **Runtime Errors**
Runtime errors occur while a program is running because the requested operation (perhaps division by zero) is invalid or cannot be executed with the values present during that run. The program stops and Python displays an error message, like the `TypeError` from `'126' / 3` or the `IndexError` from `cheeses[3]`.

3. **Logic Errors**
Logic errors are more subtle, as the code runs without stopping but produces an incorrect result because the program's logic is flawed.  Logic errors are also called **semantic errors**, because they are a mistake in the semantics (or meaning) of the code. These errors don't generate Python error messages and must be found through careful testing and debugging of the code's output.

+++

## Glossary

+++

**argument:**
A value provided to a function when the function is called.

**arithmetic operator:**
A symbol, like `+` and `*`, that denotes an arithmetic operation like addition or multiplication.

**assignment statement:**
A statement that gives a variable a value, like `n = 17`.

**body:**
The part of a loop that gets repeated.

**bug:**
An error in a program.

**built-in function:**
A function that is part of the Python language, like `abs` or `round`, so you can use it without importing a module.

**casting:**
Converting a value from one type to another, using a function like `int`, `float`, or `str`.

**comment:**
Text in a program, starting with `#`, that is there for people to read and is ignored by Python.

**concatenation:**
Joining two strings end-to-end.

**debugging:**
The process of finding and correcting errors.

**dot operator:**
The operator, `.`, used to get a function or variable from a module, like `math.sqrt`.

**element:**
One of the values in a list.

**execute:**
To run a statement and do what it says.

**expression:**
A combination of variables, values, and operators.

**f-string:**
A string with the letter `f` before the opening quote, in which expressions in curly braces are replaced by their values.

**floating-point:**
A type that represents integers and numbers with decimal parts.

**formal language:**
Any language designed for specific purposes, such as representing mathematical ideas or computer programs.

**function:**
A named sequence of statements that performs some useful operation.
Functions may or may not take arguments and may or may not produce a result.

**function call:**
An expression -- or part of an expression -- that runs a function.
It consists of the function name followed by an argument list in parentheses.

**header:**
The first line of a code block.  Header lines end with a colon.

**import statement:**
A statement that reads a module so that we can use the variables and functions it contains.

**index:**
An integer that gives the position of an element in a list. The first element has index `0`.

**integer division:**
An operator, `//`, that divides two numbers and rounds down to an integer.

**integer:**
A type that represents numbers with no fractional or decimal part.

**keyword:**
A special word, like `for`, `def` or `class`, used to specify the structure of a program. Keywords can't be used as variable names.

**list:**
A value that holds a sequence of other values, written in square brackets.

**logic error:**
An error in a program that makes it produce incorrect output.

**loop:**
A piece of code that repeats itself.

**module:**
A collection of variables and functions, like the `math` module.

**modulo operator:**
The operator, `%`, that divides two numbers and returns the remainder. Also called the modulus or remainder operator.

**natural language:**
Any language that people speak and that evolved naturally.

**operand:**
One of the values an operator operates on.

**prompt:**
Text that a program displays to tell the user what to type.

**runtime error:**
An error that happens while a program is running and makes it stop with an error message.

**state diagram:**
A picture of a set of variables and the values they refer to.

**statement:**
One or more lines of code that represent a command or action, like an assignment or a `for` loop.

**string:**
 A type that represents sequences of characters.

**syntax error:**
An error in a program that prevents it from running.

**type:**
A category of values.
The types we have seen so far are integers (type `int`), floating-point numbers (type `float`), strings (type `str`), and lists (type `list`).

**value:**
An integer, floating-point number, or string -- or one of other kinds of values we will see later.

**variable:**
A name that refers to a value.

+++

## Artificial Intelligence Assistance

+++

### Ask an AI assistant

As you work through these lessons, you can use an AI assistant or chatbot (ChatGPT or Google Gemini) in several ways to help you learn.

* If you want to learn more about a topic in the lesson, or anything is unclear, you can ask for an explanation.

* If you are having a hard time with any of the exercises, you can ask for help.

* If your code produces an error, you can paste the error message into an AI assistant and ask it to explain the error. (In Colab, the "Explain Error" button does this for you.)

In each lesson, I'll suggest exercises you can do with an AI assistant, but I encourage you to try things on your own and see what works for you.

+++

Here are some topics you could ask an AI assistant about:

* Earlier I mentioned bitwise operators, but I didn't explain why the value of `7 ^ 2` is 5. Try asking "What are the bitwise operators in Python?" or "What is the value of `7 XOR 2`?"

* I also mentioned the order of operations. For more details, ask "What is the order of operations in Python?"

* The `round` function, which we used to round a floating-point number to the nearest integer, can take a second argument. Try asking "What are the arguments of the round function?" or "How do I round pi off to three decimal places?"

* The modulus operator, `%`, behaves in a surprising way with negative numbers. Try asking "What is `-7 % 3` in Python, and why?"

+++

Most AI assistants know about Python, so they answer questions like this pretty reliably.
But remember that these tools make mistakes.
If you get code from a chatbot, test it!

+++

### Code Generation

In addition to asking an AI assistant for help, most IDEs now come with built-in AI code completion.  These can be very useful for writing code quickly, but they (generally) make it harder to learn to code because they remove the step that uses your brain.  Using your brain is a necessary part of learning.  The course website has no AI completion, but if you open this lesson in Colab you can turn it on by going to `Settings` ➡ `AI Assistance` and selecting `Show AI-powered inline completions`.  Turn it on and try it in the code blocks below.  When you start typing some code, `for` in the first example and `def` in the second example, the assistant will complete the code for you.  

```{code-cell}
# use AI Assistance to write a program that prints every even number between 0 and 50 (start by typing for)
```

```{code-cell}
# use AI Assistance to write a function that checks if a string is a palindrome (start by typing def)
```

Did you learn much here?  Do you know what the `%` sign means in the first example, or what the `[::-1]` means in the second?  Can you use these pieces of code in a different context?  I strongly suggest that you ***do not use AI-powered code generation*** when you are learning to program.  Wait until you do know how to program so that it can help you code more efficiently.  Until then, it is likely to just make coding seem more difficult.

+++

---

+++

## Exercises

```{code-cell}
# This cell tells Jupyter to provide detailed debugging information
# when a runtime error occurs. Run it before working on the exercises.

%xmode Verbose
```

### Exercise: `round`

+++

You might wonder what `round` does if a number ends in `0.5`.
The answer is that it sometimes rounds up and sometimes rounds down.
Try these examples and see what rule it follows.

```{code-cell}
round(42.5)
```

```{code-cell}
round(43.5)
```

If you are curious, ask an AI assistant, "If a number ends in 0.5, does Python round up or down?"

+++

### Exercise: mistakes help you learn

+++

When you learn a new feature, try it out and make mistakes on purpose.
That way, you learn the error messages, and when you see them again, you will know what they mean.
It is better to make mistakes deliberately now than accidentally later.

1.  You can use a minus sign to make a negative number like `-2`. What happens if you put a plus sign before a number? What about `2++2`?

```{code-cell}
```

2.  What happens if you have two values with no operator between them, like `4 2`?

```{code-cell}
```

3.  If you call a function like `round(42.5)`, what happens if you leave out one or both parentheses?

```{code-cell}
```

+++

### Exercise: `type`

+++

Recall that every expression has a value, every value has a type, and we can use the `type` function to find the type of any value.

What is the type of the value of the following expressions? Make your best guess for each one, and then use `type` to find out.

* `765`

* `2.718`

* `'2 pi'`

* `abs(-7)`

* `abs(-7.0)`

* `abs`

* `int`

* `type`

```{code-cell}
# use the type() function to find the type of an object
type(42)
```

### Exercise: arithmetic expressions

+++

The following questions give you a chance to practice writing arithmetic expressions.

1.  How many seconds are there in 42 minutes 42 seconds?

2.  How many miles are there in 10 km? Hint: there are 1.61 km in a mile.

3.  If you run a 10 km race in 42 minutes 42 seconds, what is your average pace in seconds per mile?

4.  What is your average pace in minutes and seconds per mile?

5.  What is your average speed in miles per hour?

Use variables to hold intermediate values, like the number of seconds or the number of miles, so you can use them in the later questions.

```{code-cell}

```

### Exercise: modulo and floor divide

The modulo operator `%` can be very useful for periodic structures, like clocks, particularly when combined with the floor divide operator `//`.  Use the `%` and `//` operators to convert 123456789 seconds into hours : minutes : seconds.

```{code-cell}

```

### Exercise: lists

+++

1.  Make a list of the days of the week, as strings, and give it the name `days`.

2.  Use `len` to check that your list has seven elements.

3.  Use an index to display the first day of the week, and another to display the last day. What index does the last day have, and why?

4.  Use a `for` loop to print each day on its own line.

```{code-cell}

```
