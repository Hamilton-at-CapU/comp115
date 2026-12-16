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

# Sequences

A **sequence** is an object that contains other objects in a particular order.  Each item stored in the sequence is called an **element** and each element can be accessed using an integer index that represents the position of the element in the sequence.  There are several build-in sequence types in Python, including:

*   **Lists**: Mutable sequences whose elements can be any type.  List syntax has comma-separated elements enclosed in square brackets `[]`, like `[1, 2, 3]` or `['a', 'b', 'c']`.

*   **Tuples**: Immutable sequences whose elements can be any type.  Tuple syntax has comma-separated elements enclosed in round brackets `()`, like `(1, 2, 3)` or `('a', 'b', 'c')`.

*   **Strings**: Immutable sequences whose elements must be characters.  Strings are created by enclosing characters in quotes, like `'spam'` or `"hamster"`.

Notice that lists are mutable, while tuples and strings are immutable.  **Mutable** means that elements can be changed (or 'mutated') after they have been created.  **Immutable** means can elements not be changed after they have been created.  The important difference between mutable and immutable will become clearer when we learn more about **aliasing** in this lesson.


This lesson will cover each of these sequence types in detail. 

+++

## Quick Intro to Methods

+++

We have seen operators, like `+`, `*`, and `==`, as well as functions, like `print()`, `len()`, and `abs()`.  You can find a full list of built-in functions in the Python Docs [Built-in Functions](https://docs.python.org/3/library/functions.html).

We have not yet used methods.  A **method** is similar to a function -- it takes arguments and returns a value -- but the syntax is different.  For example, the method `upper` takes a string and returns a new string with all uppercase letters.

Instead of the function syntax `upper(word)`, it uses the method syntax `word.upper()`.  

```{code-cell}
word = 'banana'
new_word = word.upper()
new_word
```

This use of the dot operator specifies the name of the method, `upper`, and the name of the string to apply the method to, `word`.
The empty parentheses indicate that this method takes no arguments.

A method call is called an **invocation**; in this case, we would say that we are invoking `upper` on `word`.

+++

Note that the method syntax is not specific to sequences, I am introducing it here because there are many useful sequence methods.  We will learn more about methods when we discuss classes in a future lesson.

+++

## Strings

+++

As you already know, a string is a sequence of characters. A character can be a letter (in almost any alphabet), a digit, a punctuation mark, or white space.

Strings are created by enclosing characters in double `"` or single `'` quotes.

```{code-cell}
fruit = 'banana'
notfruit = "bacon"
```

Here are the index values of each element in the `fruit` string.

```{code-cell}
for i in range(len(fruit)):
  print(f'fruit[{i}] is {fruit[i]}')
```

An empty string can be created using quotes with nothing between them.

```{code-cell}
empty_string = ''
```

### String comparison

The relational operators work on strings. To see if two strings are
equal, we can use the `==` operator.

```{code-cell}
word = 'banana'

if word == 'banana':
    print('All right, word is banana.')
```

Other relational operations are useful for putting words in alphabetical
order:

```{code-cell}
def compare_word(word):
    if word < 'banana':
        print(word, 'comes before banana.')
    elif word > 'banana':
        print(word, 'comes after banana.')
    else:
        print('All right, banana.')
```

```{code-cell}
compare_word('apple')
```

Python does not handle uppercase and lowercase letters the same way
people do. All the uppercase letters come before all the lowercase
letters, so:

```{code-cell}
compare_word('Pineapple')
```

To solve this problem, we can convert strings to a standard format, such as all lowercase, before performing the comparison.
Keep that in mind if you have to defend yourself against a man armed with a Pineapple.

+++

### String methods

Strings provide methods that perform a variety of useful operations. 
A method is similar to a function -- it takes arguments and returns a value -- but the syntax is different.
For example, the method `upper` takes a string and returns a new string with all uppercase letters.

Instead of the function syntax `upper(word)`, it uses the method syntax `word.upper()`.

```{code-cell}
word = 'banana'
new_word = word.upper()
new_word
```

This use of the dot operator specifies the name of the method, `upper`, and the name of the string to apply the method to, `word`.
The empty parentheses indicate that this method takes no arguments.

+++

The `split` method parses (ie splits) a string on a specified delimiter (ie character)

```{code-cell}
word.split('n')
```

This is particularly useful if need to make a list out of some data in string format that are separated by commas

```{code-cell}
data = '12, 23, 42, 65'
data.split(', ')
```

## Lists

+++

Lists are one of Python's most useful built-in types.  List can be created using comma-separated elements enclosed in square brackets `[]`

```{code-cell}
numbers = [42, 123]
```

And here's a list of three strings.

```{code-cell}
cheeses = ['Cheddar', 'Edam', 'Gouda']
```

The elements of a list don't have to be the same type.
The following list contains a string, a float, and an integer.

```{code-cell}
mixed = ['spam', 2.0, 5]
```

Here are the index values of each element in the `mixed` string.

```{code-cell}
for i in range(len(mixed)):
  print(f'mixed[{i}] is {mixed[i]}')
```

A list that contains no elements is called an empty list; you can create
one with empty brackets, `[]`, or with the `list()` function.

```{code-cell}
empty_list = []
print(empty_list)

another_empty_list = list()
print(another_empty_list)
```

#### List methods

Python provides methods that operate on lists. For example, `append`
adds a new element to the end of a list:

```{code-cell}
letters = ['a', 'b', 'c', 'd']
letters.append('e')
letters
```

Note that if we try to `append` a list to a list, we get a nested list

```{code-cell}
letters.append(['f','g'])
letters
```

`extend` takes a list as an argument and appends each of the elements:

```{code-cell}
letters.extend(['h', 'i'])
letters
```

Note that `extend` and the `+` operator work similarly, except that `extend` modifies the list in place, while `+` creates a new list that can be assigned.

```{code-cell}
new_letters = letters + ['j', 'k']
new_letters
```

There are two methods that remove elements from a list.
If you know the index of the element you want, you can use `pop`.

```{code-cell}
popped = letters.pop(1)
popped
```

The return value is the element that was removed.
And we can confirm that the list has been modified.

```{code-cell}
letters
```

If you know the element you want to remove (but not the index), you can use `remove`:

```{code-cell}
removed = letters.remove('a')
removed
```

The return value from `remove` is `None`.
But we can confirm that the list has been modified.

```{code-cell}
letters
```

If the element you ask for is not in the list, that's a ValueError.

```{code-cell}
%%expect ValueError

letters.remove('a')
```

### Sorting lists

Python provides a built-in function called `sorted` that sorts the elements of a list.

```{code-cell}
scramble = ['c', 'a', 'b']
unscrambled = sorted(scramble)
unscrambled
```

The original list is unchanged.

```{code-cell}
scramble
```

`sorted` works with any kind of sequence, not just lists. So we can sort the letters in a string like this.

```{code-cell}
sorted('letters')
```

Note that the result is a list, not a string.

+++

## Tuples

```{code-cell}
animals = 'cat', 'lizard', 'duck'
print(animals)

plants = ('pinapple', 'elderberry', 'shrubbery')
print(plants)
```

The elements of a tuple don't have to be the same type.
The following tuple contains strings, a float, and an integer.

```{code-cell}
stuff = ('ball', 67, 'potato', 3.14)
```

Here are the index values of each element in the `stuff` tuple.

```{code-cell}
for i in range(len(stuff)):
  print(f'stuff[{i}] is {stuff[i]}')
```

A tuple that contains no elements can be created with empty brackets, `()`, or with the `tuple()` function.

```{code-cell}
empty_tuple = ()
print(empty_tuple)

another_empty_tuple = tuple()
print(another_empty_tuple)
```

A tuple that contains one element can be created with a value followed by a comma.

```{code-cell}
one_tuple = ('hello',)
print(one_tuple)
```

A value enclosed in brackets does not create a one element tuple.

```{code-cell}
not_a_tuple = ('hello')
print(not_a_tuple)
```

### Tuple Assignment

You can put a tuple of variables on the left side of an assignment, and a tuple of values on the right.

```{code-cell}
a, b = 1, 2
```

The values are assigned to the variables from left to right -- in this example, `a` gets the value `1` and `b` gets the value `2`.
We can display the results like this:

```{code-cell}
a, b
```

More generally, if the left side of an assignment is a tuple, the right side can be any kind of sequence -- string, list or tuple. 
For example, to split an email address into a user name and a domain, you could write:

```{code-cell}
email = 'monty@python.org'
username, domain = email.split('@')
```

The return value from `split` is a list with two elements -- the first element is assigned to `username`, the second to `domain`.

```{code-cell}
username, domain
```

The number of variables on the left and the number of values on the
right have to be the same -- otherwise you get a `ValueError`.

```{code-cell}
%%expect ValueError
a, b = 1, 2, 3
```

Tuple assignment is useful if you want to swap the values of two variables.
With conventional assignments, you have to use a temporary variable, like this:

```{code-cell}
temp = a
a = b
b = temp
```

That works, but with tuple assignment we can do the same thing without a temporary variable.

```{code-cell}
a, b = b, a
```

This works because all of the expressions on the right side are evaluated before any of the assignments.

+++

### Tuples as return values

Strictly speaking, a function can only return one value, but if the
value is a tuple, the effect is the same as returning multiple values.
For example, if you want to divide two integers and compute the quotient
and remainder, it is inefficient to compute `x//y` and then `x%y`. It is
better to compute them both at the same time.

The built-in function `divmod` takes two arguments and returns a tuple
of two values, the quotient and remainder.

```{code-cell}
divmod(7, 3)
```

We can use tuple assignment to store the elements of the tuple in two variables. 

```{code-cell}
quotient, remainder = divmod(7, 3)
quotient
```

```{code-cell}
remainder
```

Here is an example of a function that returns a tuple.

```{code-cell}
def min_max(t):
    return min(t), max(t)
```

`max` and `min` are built-in functions that find the largest and smallest elements of a sequence. 
`min_max` computes both and returns a tuple of two values.

```{code-cell}
min_max([2, 4, 1, 3])
```

We can assign the results to variables like this:

```{code-cell}
low, high = min_max([2, 4, 1, 3])
low, high
```

## Sequence Indexing

+++

Notice that the elements of all the sequence types are denoted using the `[i]` syntax, where `i` is an integer representing the index of the element, starting from `0`.

You can access the third element of the `stuff` tuple with `stuff[2]` (note that `[2]` is the third element, not the second, because index counting starts at zero).

```{code-cell}
stuff[2]
```

Similarly for the `cheeses` list

```{code-cell}
cheeses[0]
```

### Negative Indicies

Negative integers are valid indecies.  Index `-1` is the last element, `-2` is the second last element, etc.  This means that `cheeses[-1]` is the last cheese in our `cheeses` list and `stuff[-4]` is the first element of our `stuff` tuple.

```{code-cell}
cheeses[-1]
```

```{code-cell}
stuff[-4]
```

Note that `stuff` has four elements, so while `stuff[4]` will be an invalid index, `stuff[-4]` is a valid index because the negative counting starts from `-1`, not from `0`.

+++

### Slices

A segment of a sequence is called a **slice**.  Selecting a slice is similar to selecting an element using its index, except that you use `[n:m]` to return the part of the string from the `n`th element to the `m`th element, including the first but excluding the second.

```{code-cell}
fruit = 'banana'
fruit[0:3]
```

The behavior of not including the `m`th element may seem counter intuitive, but I like to think about it this way.  A slice from `0` to `3` should include 3 elements because 3-0=3. Staring with the `0` element (because counting in Python always starts with 0), the three elements of the slice should be `0`, `1`, and `2`.

+++

For example, the slice `[3:6]` selects the letters `ana`.  Note that `6` is legal as the second part of a slice, but not legal as an index.

```{code-cell}
fruit[3:6]
```

If you omit the first index, the slice starts at the beginning of the sequence.

```{code-cell}
fruit[:4]
```

If you omit the second index, the slice goes to the end of the sequence:

```{code-cell}
fruit[2:]
```

If the first index is greater than or equal to the second, the result is an **empty sequence**:

```{code-cell}
fruit[3:3]
```

Continuing this example, what do you think `fruit[:]` means? Try it and
see.

```{code-cell}
fruit[:]
```

Note that the above example used a string to demonstrate slicing, but slicing works for all ordered collections.  Here are some slicing examples with our `cheeses` list and our `stuff` tuple.

```{code-cell}
cheeses[1:]
```

```{code-cell}
stuff[2:4]
```

## Nesting

+++

A sequence can be **nested** within another sequence.  

```{code-cell}
nested = ['spam', 42, 22.5, [10, 20]]
```

```{code-cell}
for i in range(len(nested)):
  print(f'nested[{i}] is {nested[i]}')
```

The length of a list containing lists is simply the length the outermost list, it does not include the inner lists.  This means that `nested` has a length of 4, not 5, because `[10, 20]` is one element of the outer list.

```{code-cell}
len(nested)
```

To access a nested list, you can use multiple `[]`'s.  

```{code-cell}
print(nested[3][0])
print(nested[3][1])
```

This works because `mixed[3]` is really just the list `[10, 20]`, so `mixed[3][0]` is the `[0]` element of `[10, 20]`.

+++

Accessing the elements of a nested string is the same.

```{code-cell}
print(nested[0][0])
print(nested[0][1])
print(nested[0][2])
print(nested[0][3])
```

## Sequence Operators, Functions, and Methods 

+++

We have seen operators, like `+`, `*`, and `==`, as well as functions, like `print()`, `len()`, and `abs()`.  You can find a full list of built-in functions in the Python Docs [Built-in Functions](https://docs.python.org/3/library/functions.html).  You can find a full list of methods for lists and tuples in the Python Docs [Data Structures](https://docs.python.org/3/tutorial/datastructures.html).  You can find a full list of methods for strings in [String Methods](https://docs.python.org/3.6/library/stdtypes.html#string-methods)

+++

The `+` operator concatenates sequences.

```{code-cell}
list1 = [1, 2]
list2 = [3, 4]
list1 + list2
```

```{code-cell}
string1 = 'Hello '
string2 = 'World '
string1 + string2
```

```{code-cell}
tuple1 = (1, 2)
tuple2 = (3, 4)
tuple1 + tuple2
```

The `*` operator repeats a sequence a given number of times.

```{code-cell}
print(list1 * 3)
print(string1 * 4)
print(tuple1 * 5)
```

No other mathematical operators work with lists, but the built-in function `sum` adds up the elements.

```{code-cell}
sum(tuple1)
```

And `min` and `max` find the smallest and largest elements.

```{code-cell}
min(tuple1)
```

```{code-cell}
max(tuple2)
```

The `len` function returns the length of a sequence.

```{code-cell}
len(cheeses)
```

The `in` operator works on lists and tuples in the same way it works on strings -- it checks whether a given element appears anywhere in the list.

```{code-cell}
'Edam' in cheeses
```

```{code-cell}
'Wensleydale' in cheeses
```

For nested lists, the nested list still counts as a single element -- so in the following list `10` is not considered to be an element of `t` because it is an element of a nested list, not `t`.

```{code-cell}
t = ['spam', 2.0, 5, [10, 20]]
10 in t
```

## Lists vs. Strings

+++

A string is a sequence of characters and a list is a sequence of values,
but a list of characters is not the same as a string. 
To convert from a string to a list of characters, you can use the `list` function.

```{code-cell}
s = 'spam'
t = list(s)
t
```

The `list` function breaks a string into individual letters.
If you want to break a string into words, you can use the `split` method:

```{code-cell}
s = 'pining for the fjords'
t = s.split()
t
```

An optional argument called a **delimiter** specifies which characters to use as word boundaries. The following example uses a hyphen as a delimiter.

```{code-cell}
s = 'ex-parrot'
t = s.split('-')
t
```

If you have a list of strings, you can concatenate them into a single string using `join`.
`join` is a string method, so you have to invoke it on the delimiter and pass the list as an argument.

```{code-cell}
delimiter = ' '
t = ['pining', 'for', 'the', 'fjords']
s = delimiter.join(t)
s
```

In this case the delimiter is a space character, so `join` puts a space
between words.
To join strings without spaces, you can use the empty string, `''`, as a delimiter.

```{code-cell}
''.join(t)
```

## Mutable vs. Immutable

+++

Lists are mutable, strings and tuples are immutable. This means that elements of a list can be re-assigned "in place".  When the bracket operator appears on the left side of an assignment, it identifies the element of the list
that will be assigned.

```{code-cell}
numbers = [42, 123]
print(numbers)

numbers[1] = 17
print(numbers)
```

The second element of `numbers`, which used to be `123`, is now `17`.

+++

This assignment can not be done with strings or tuples.

```{code-cell}
%%expect TypeError

atuple = (42, 123)
atuple[1] = 17
```

The phrase 'tuple object does not support item assignment' in the TypeError means that you can not re-assign a value to a specific item in a tuple - because tuples are immutable.  

+++

Strings are also immutable.  You might expect this code to turn `befuddle` into `bemuddle`, but it does not.

```{code-cell}
%%expect TypeError

astring = 'befuddle'
astring[2] = 'm'

```

In order to understand why we might want immutable sequence types, we first need to understand a little about objects and their values.

+++

## Objects, Values, and the `is` Operator

+++

If we run these assignment statements:

```{code-cell}
a = 'banana'
b = 'banana'
```

We know that `a` and `b` both refer to a string, but we don't know whether they refer to the *same* string.
There are two possible states, shown in the following figure.

```{code-cell}
from diagram import Frame, Stack, Binding, Value, diagram

s = 'banana'
bindings = [Binding(Value(name), Value(repr(s))) for name in 'ab']
frame1 = Frame(bindings, dy=-0.25)

binding1 = Binding(Value('a'), Value(repr(s)), dy=-0.11)
binding2 = Binding(Value('b'), draw_value=False, dy=0.11)
frame2 = Frame([binding1, binding2], dy=-0.25)

stack = Stack([frame1, frame2], dx=1.7, dy=0)
```

```{code-cell}
width, height, x, y = [2.85, 0.76, 0.17, 0.51]
ax = diagram(width, height)
bbox = stack.draw(ax, x, y)
# adjust(x, y, bbox)
```

In the diagram on the left, `a` and `b` refer to two different objects that have the
same value. In the diagram on the right, they refer to the same object.
To check whether two variables refer to the same object, you can use the `is` operator.

```{code-cell}
a = 'banana'
b = 'banana'
a is b
```

In this example, Python only created one string object, and both `a`
and `b` refer to it.
But when you create two lists, you get two objects.

```{code-cell}
a = [1, 2, 3]
b = [1, 2, 3]
a is b
```

So the state diagram looks like this.

```{code-cell}
t = [1, 2, 3]
binding1 = Binding(Value('a'), Value(repr(t)))
binding2 = Binding(Value('b'), Value(repr(t)))
frame = Frame([binding1, binding2], dy=-0.25)
```

```{code-cell}
width, height, x, y = [1.16, 0.76, 0.21, 0.51]
ax = diagram(width, height)
bbox = frame.draw(ax, x, y)
# adjust(x, y, bbox)
```

In this case we would say that the two lists are **equivalent**, because they have the same elements, but not **identical**, because they are not the same object.
If two objects are identical, they are also equivalent, but if they are equivalent, they are not necessarily identical.

+++

## Aliasing

+++

If `a` refers to an object and you assign `b = a`, then both variables refer to the same object.

```{code-cell}
a = [1, 2, 3]
b = a
b is a
```

So the state diagram looks like this.

```{code-cell}
t = [1, 2, 3]
binding1 = Binding(Value('a'), Value(repr(t)), dy=-0.11)
binding2 = Binding(Value('b'), draw_value=False, dy=0.11)
frame = Frame([binding1, binding2], dy=-0.25)
```

```{code-cell}
width, height, x, y = [1.11, 0.81, 0.17, 0.56]
ax = diagram(width, height)
bbox = frame.draw(ax, x, y)
# adjust(x, y, bbox)
```

The association of a variable with an object is called a **reference**.
In this example, there are two references to the same object.

An object with more than one reference has more than one name, so we say the object is **aliased**.
If the aliased object is mutable, changes made with one name affect the other.
In this example, if we change the object `b` refers to, we are also changing the object `a` refers to.

```{code-cell}
b[0] = 5
a
```

So we would say that `a` "sees" this change, or that changing `b` also changes `a`.
Although this behavior can be useful, it is error-prone.
In general, it is safer to avoid aliasing when you are working with mutable objects.  
Similarly, if you do not expect the sequence to be altered in your code, use an immutable type (tuple or string) instead of a mutable one (list).  

For immutable objects, aliasing is not as much of a problem.
In this example:

```{code-cell}
a = 'banana'
b = 'banana'
a is b
```

It rarely makes a difference whether `a` and `b` refer to the same
string because we can not alter either `a` or `b`.

```{code-cell}
%%expect TypeError
a[0] = 'T'
print(b)
```



+++

## Lists as function arguments

+++

When you pass a list to a function, the function gets a reference to the
list. If the function modifies the list, the caller sees the change. For
example, `pop_first` uses the list method `pop` to remove the first element from a list.

```{code-cell}
def pop_first(alist):
    return alist.pop(0)
```

We can use it like this.

```{code-cell}
letters = ['a', 'b', 'c']
print(f'Before pop_first call letters is {letters}')

first = pop_first(letters)
print(f'After pop_first call letters is {letters}, first is {first}')
```

The return value is the first element, as would be expected from the return statement in `pop_first`.  However, the first element has also been removed from the list -- as we can see by printing the list after the `pop_first` call.  This modification of the `letters` list is possible because lists are mutable.

+++

In this example, the parameter `alist` and the variable `letters` are aliases for the same object, so the state diagram looks like this:

```{code-cell}
from diagram import Bbox, make_list, adjust, Binding, Value, Frame, Stack, diagram

lst = make_list('abc', dy=-0.3, offsetx=0.1)
binding1 = Binding(Value('letters'), draw_value=False)
frame1 = Frame([binding1], name='__main__', loc='left')

binding2 = Binding(Value('alist'), draw_value=False, dx=0.61, dy=0.35)
frame2 = Frame([binding2], name='pop_first', loc='left', offsetx=0.08)

stack = Stack([frame1, frame2], dx=-0.3, dy=-0.5)
```

```{code-cell}
width, height, x, y = [2.04, 1.24, 1.06, 0.85]
ax = diagram(width, height)
bbox1 = stack.draw(ax, x, y)
bbox2 = lst.draw(ax, x+0.5, y)
bbox = Bbox.union([bbox1, bbox2])
adjust(x, y, bbox)
```

Passing a reference to an object as an argument to a function creates a form of aliasing.
If the function modifies the object, those changes persist after the function is done.

+++

If you do not want a function to change the value of a sequence parameter then it is better to make the parameter an immutable tuple.

```{code-cell}
def get_first(atuple):
    return atuple[0]

letters = ('a', 'b', 'c')
print(f'Before get_first call letters is {letters}')

first = get_first(letters)
print(f'After get_first call letters is {letters}, first is {first}')
```

In this example, the `letters` tuple can not be modified by the `get_first` function.

+++

## Argument packing with tuples

+++

Functions can take a variable number of arguments. 
A parameter name that begins with the `*` operator **packs** arguments into a tuple.
For example, the following function takes any number of arguments and computes their arithmetic mean -- that is, their sum divided by the number of arguments. 

```{code-cell}
def mean(*args):
    return sum(args) / len(args)
```

The parameter can have any name you like, but `args` is conventional.
We can call the function like this:

```{code-cell}
mean(1, 2, 3)
```

If you have a sequence of values and you want to pass them to a function as multiple arguments, you can use the `*` operator to **unpack** the tuple.
For example, `divmod` takes exactly two arguments -- if you pass a tuple as a parameter, you get an error.

```{code-cell}
%%expect TypeError
t = (7, 3)
divmod(t)
```

Even though the tuple contains two elements, it counts as a single argument.
But if you unpack the tuple, it is treated as two arguments.

```{code-cell}
divmod(*t)
```

Packing and unpacking can be useful if you want to adapt the behavior of an existing function.
For example, this function takes any number of arguments, removes the lowest and highest, and computes the mean of the rest.

```{code-cell}
def trimmed_mean(*args):
    low, high = min_max(args)
    trimmed = list(args)
    trimmed.remove(low)
    trimmed.remove(high)
    return mean(*trimmed)
```

First it uses `min_max` to find the lowest and highest elements.
Then it converts `args` to a list so it can use the `remove` method.
Finally it unpacks the list so the elements are passed to `mean` as separate arguments, rather than as a single list.

Here's an example that shows the effect.

```{code-cell}
mean(1, 2, 3, 10)
```

```{code-cell}
trimmed_mean(1, 2, 3, 10)
```

This kind of "trimmed" mean is used in some sports with subjective judging -- like diving and gymnastics -- to reduce the effect of a judge whose score deviates from the others. 

+++

## Example: Parsing a Script

+++

In this example, we will read the screen play of the 1974 film "Monty Python and the Holy Grail" and extract all the lines spoken by a specific character that contain a particular word.

First, download the script and make it into a list of lines.  This is the same thing we did with the `words.txt` file from last lesson.

```{code-cell}
download('https://raw.githubusercontent.com/Hamilton-at-CapU/comp115/main/datafiles/holygrail.txt')
with open('holygrail.txt', 'r') as f:
    script = [line for line in f]

script
```

How many lines are in the script?

```{code-cell}
len(script)
```

Notice that each line in the script that is spoken by a character starts with the character's name in uppercase, followed by a colon, then the line the character speaks.  Let's make a list of the lines from a particular character.  We'll use the `upper()` and `startswith()` string methods.

```{code-cell}
character = 'Arthur'
result = []
for line in script:
    if line.startswith(character.upper() + ':'):
        result.append(line)

result
```

Let's encapsulate this in a function.

```{code-cell}
def lines_by_character(script, character):
    """Return list of lines spoken by `character` (case-insensitive).
    Matches lines that start with the character name in ALL CAPS followed by a colon.
    """
    result = []
    for line in script:
        if line.startswith(character.upper() + ':'):
            result.append(line)
    return result

lines_by_character(script, 'Arthur')
```

Now let's see how many times Arthur says "nee".  Since it might be written as "Nee", or "nee", so we will make the comparison lower case with the `lower()` string method.

```{code-cell}
for line in lines_by_character(script, 'arthur'):
    if 'nee' in line.lower():
        print(line)
```

And encapsulate that in a function that returns a list.

```{code-cell}
def words_by_character(script, character, word):
    """
    Return list of lines spoken by `character` (case-insensitive) that contain `word` (case-insensitive).
    """
    result = []
    for line in lines_by_character(script, character):
        if word.lower() in line.lower():
            result.append(line)
    return result

words_by_character(script, 'arthur', 'nee')
```

## Debugging

+++

Note that most list methods modify the argument and return `None`.
This is the opposite of the string methods, which return a new string and leave the original alone.

If you are used to writing string code like this:

```{code-cell}
word = 'plumage!'
word = word.strip('!')
word
```

It is tempting to write list code like this:

```{code-cell}
t = [1, 2, 3]
t = t.remove(3)           # WRONG!
```

`remove` modifies the list and returns `None`, so next operation you perform with `t` is likely to fail.

```{code-cell}
%%expect AttributeError

t.remove(2)
```

This error message takes some explaining.
An **attribute** of an object is a variable or method associated with it.
In this case, the value of `t` is `None`, which is a `NoneType` object, which does not have a attribute named `remove`, so the result is an `AttributeError`.

If you see an error message like this, you should look backward through the program and see if you might have called a list method incorrectly.

+++

## Glossary

+++

**list:**
 An object that contains a sequence of values.

**element:**
 One of the values in a list or other sequence.

**nested list:**
A list that is an element of another list.

**delimiter:**
 A character or string used to indicate where a string should be split.

**equivalent:**
 Having the same value.

**identical:**
 Being the same object (which implies equivalence).

**reference:**
 The association between a variable and its value.

**aliased:**
If there is more than one variable that refers to an object, the object is aliased.

**attribute:**
 One of the named values associated with an object.

 **sequence:**
 An ordered collection of values where each value is identified by an integer index.

**character:**
An element of a string, including letters, numbers, and symbols.

**index:**
 An integer value used to select an item in a sequence, such as a character in a string. In Python indices start from `0`.

**slice:**
 A part of a string specified by a range of indices.

**empty string:**
A string that contains no characters and has length `0`.

**object:**
 Something a variable can refer to. An object has a type and a value.

**immutable:**
If the elements of an object cannot be changed, the object is immutable.

**mutable:**
If the elements of an object can be changed, the object is mutable.

**invocation:**
 An expression -- or part of an expression -- that calls a method.

**pack:**
Collect multiple arguments into a tuple.

**unpack:**
Treat a tuple (or other sequence) as multiple arguments.

+++

## Exercises

```{code-cell}
# This cell tells Jupyter to provide detailed debugging information
# when a runtime error occurs. Run it before working on the exercises.

%xmode Verbose
```

The following exercises uses the word list that we used last lesson.  Here is the code to download the `word.txt` file and make a words list.

```{code-cell}
download('https://raw.githubusercontent.com/Hamilton-at-CapU/comp115/main/datafiles/words.txt')
with open('words.txt', 'r') as f:
    words = [line for line in f]
```

### Exercise: Anagrams

Two words are anagrams if you can rearrange the letters from one to spell the other.
For example, `tops` is an anagram of `stop`.

One way to check whether two words are anagrams is to sort the letters in both words.
If the lists of sorted letters are the same, the words are anagrams.

Write a function called `is_anagram` that takes two strings and returns `True` if they are anagrams.

```{code-cell}

```

Here are assert statements that should pass your `is_anagram` function.

```{code-cell}
assert is_anagram('tops', 'stop')
assert is_anagram('skate', 'takes')
assert not is_anagram('tops', 'takes')
assert not is_anagram('skate', 'stop')
```

Using your function and the word list, find all the anagrams of `takes`.

```{code-cell}

```

### Exercise: Palindrome

Python provides a built-in function called `reversed` that takes as an argument a sequence of elements -- like a list or string -- and returns a `reversed` object that contains the elements in reverse order.

```{code-cell}
reversed('parrot')
```

If you want the reversed elements in a list, you can use the `list` function.

```{code-cell}
list(reversed('parrot'))
```

Or if you want them in a string, you can use the `join` method.

```{code-cell}
''.join(reversed('parrot'))
```

So we can write a function that reverses a word like this.

```{code-cell}
def reverse_word(word):
    return ''.join(reversed(word))
```

A palindrome is a word that is spelled the same backward and forward, like "noon" and "rotator".
Write a function called `is_palindrome` that takes a string argument and returns `True` if it is a palindrome and `False` otherwise.

```{code-cell}

```

Here are some assert statements that your `is_palindrome` function should pass.

```{code-cell}
assert is_palindrome('bob')
assert not is_palindrome('bolton')
assert not is_palindrome('alice')
assert is_palindrome('racecar')
assert is_palindrome('a')
assert is_palindrome('')
```

Now use the words list to find all of the palindromes with at least 7 letters.

```{code-cell}

```

### Exercise: Reverse Sentence

Write a function called `reverse_sentence` that takes as an argument a string that contains any number of words separated by spaces.
It should return a new string that contains the same words in reverse order.
For example, if the argument is "Reverse this sentence", the result should be "Sentence this reverse".

Hint: You can use the `capitalize` methods to capitalize the first word and convert the other words to lowercase.

+++

To get you started, here's an outline of the function with doctests.

```{code-cell}
def reverse_sentence(input_string):
    '''Reverse the words in a string and capitalize the first.
    '''
    return None
```

```{code-cell}

```

Here are some unit tests that your `reverse_sentence` function should pass.

```{code-cell}
assert reverse_sentence('Reverse this sentence') == 'Sentence this reverse'
assert reverse_sentence('Python') == 'Python'
assert reverse_sentence('') == ''
assert reverse_sentence('One for all and all for one') == 'One for all and all for one'
```

### Exercise: Length of a list of strings

Write a function called `total_length` that takes a list of strings and returns the total length of the strings.
The total length of the words in `word_list` should be around a million.

```{code-cell}

```

[Think Python: 3rd Edition](https://allendowney.github.io/ThinkPython/index.html)

Copyright 2024 [Allen B. Downey](https://allendowney.com) with modifications by Andrew Hamilton (2026)

Code license: [MIT License](https://mit-license.org/)

Text license: [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-nc-sa/4.0/)
