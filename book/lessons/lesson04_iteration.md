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

print('Lesson is ready.')
```

# Iteration

+++

Iteration is the ability to run a block of statements repeatedly. We've already seen a kind of iteration using a `for` loop.  In this lesson we will develop a deeper understanding of the `for` loop and be introduced to another type of loop, called a `while` loop.  But first, we need to understand a little more about sequences and updating variables because they are commonly used in loops.

+++

## Sequences

+++

In Python a **collection** is an object that contains other objects.  You can think of it like the English word collection, a car collection is a bunch of cars, a toy collection is a bunch of toys.  Each item stored in the collection is called an **element**.  A **sequence** is specific type of collection in which the items arranged in a particular order.  In a sequence you can access each item using an integer **index** that represents its position in the sequence.  We will learn more about collections later; for this lesson we will focus on the basics of two types of sequences, strings and lists.

+++

### Strings
We have already seen one type of sequence, **strings**.  A string is a sequence of characters arranged in a particular order.  A **character** can be a letter (in almost any alphabet), a digit (0-9), a punctuation mark (like !, ?, or @), or a white space (like a space, a tab, or a new line).  Strings are created by putting a bunch of characters inside quotation marks (`'`, or `"`).  Here is an example of a string.

```{code-cell}
fruit = 'banana'
```

### Lists
We met lists in Lesson 1.  Like a string, a **list** is a sequence of values. In a string, the
values are characters; in a list, they can be any type.  Here are a few lists we will use in this lesson, starting with a list of integers.

```{code-cell}
numbers = [42, 123]
```

And here is a list of strings.

```{code-cell}
cheeses = ['Cheddar', 'Edam', 'Gouda']
```

The elements of a list don't have to be the same type.
The following list contains a string, a float, and an integer.

```{code-cell}
mixed_bag = ['spam', 2.0, 5]
```

Lists can also have no elements, here is an example of an empty list.

```{code-cell}
empty = []
```

You can print the content of a list using the `print` function or simply by making the list the last expression in the cell.

```{code-cell}
print(cheeses)
```

```{code-cell}
cheeses
```

### Elements are labeled by index
As you saw with lists in Lesson 1, each element in a sequence is labeled with an **index**, starting from 0.   The following figure shows the state diagram for `cheeses`, `numbers` and `empty`.  It also shows the state diagram for the string 'bananas'.  Notice that the indexing convention for strings is the same as for lists because both strings and lists sequences.

```{code-cell}
from diagram import make_list, Binding, Value

list1 = make_list(cheeses, dy=-0.3, offsetx=0.17)
binding1 = Binding(Value('cheeses'), list1)

list2 = make_list(numbers, dy=-0.3, offsetx=0.17)
binding2 = Binding(Value('numbers'), list2)

list3 = make_list(empty, dy=-0.3, offsetx=0.1)
binding3 = Binding(Value('empty'), list3)

list4 = make_list('banana', dy=-0.3, offsetx=0.1, name='string')
binding4 = Binding(Value('banana'), list4)
```

```{code-cell}
from diagram import diagram, adjust, Bbox

width, height, x, y = [6.66, 1.58, 0.45, 1.2]
ax = diagram(width, height)
bbox1 = binding1.draw(ax, x, y)
bbox2 = binding2.draw(ax, x+2.25, y)
bbox3 = binding3.draw(ax, x+4.5, y)
bbox4 = binding4.draw(ax, x+6.75, y)

#bbox = Bbox.union([bbox1, bbox2, bbox3, bbox4])
#adjust(x, y, bbox)
```

Notice that the index values go from zero to one less than the number of elements in the list.  In computer programming it is common to start counting from zero, not one.

+++

### Accessing elements by index

You can access an element in a sequence by its index using the bracket operator. The following example uses a string; but the concepts here apply to any sequence.  This example statement selects the character with index 1 from `fruit` and assigns it to `letter`:

```{code-cell}
letter = fruit[1]
```

What is the value of `letter`?  

```{code-cell}
letter
```

The value of `letter` is `a` because index counting for sequences starts at 0, not 1.  The "first" element of a sequence has index `0`, so it is often called the 0th (pronounced "zero-eth") element.   

```{code-cell}
fruit[0]
```

This slight shift in language can be a source of considerable confusion for beginner programmers, so be careful whenever you use "first",  "second", "third", etc to talk about the position of an element in a sequence.

+++

The index in brackets can be a variable.  It is common (but not necessary) to use a variable named `i` to denote a variable that represents an index.

```{code-cell}
i = 1
fruit[i]
```

Or an expression that contains variables and operators.

```{code-cell}
fruit[i+1]
```

But the value of the index has to be an integer -- otherwise you get a `TypeError`.

```{code-cell}
%%expect TypeError

fruit[1.5]
```

We can use the built-in function `len` to get the length of a sequence.

```{code-cell}
n = len(fruit)
n
```

To get the last letter of a string, you might be tempted to write this:

```{code-cell}
%%expect IndexError

fruit[n]
```

But that causes an `IndexError` because there is no letter in `'banana'` with the index 6. Because we started counting at `0`, the six letters are numbered `0` to `5`. To get the last character, you have to subtract `1` from `n`:

```{code-cell}
fruit[n-1]
```

## `for` Loops

+++

We have been using `for` loops since Lesson 1 to execute some code a definite number of times.  As a reminder, here is a loop that runs six times.

```{code-cell}
for i in range(6):
  print(i)
```

The header is the keyword `for`, the **loop variable** (here `i`), the keyword `in`, a sequence of some kind, and a colon.  The indented body runs once for each value in the sequence.

So far we have only called `range` with one argument, which counts from `0` up to (but not including) that number.  `range` can also take two arguments, a start and a stop:

```{code-cell}
for i in range(2, 6):
  print(i)
```

And a third argument, the **step**, which is how much to count by each time.  A negative step counts down.

```{code-cell}
for i in range(10, 0, -3):
  print(i)
```

Like `range(6)`, `range(2, 6)` and `range(10, 0, -3)` include the start but stop *before* the stop value.

+++

### Loop by Index

We can use a loop over a sequence of integers to access each element in a sequence using the index values.  This is called a **loop by index**.  Here is an example that accesses the value of each element of the `fruit` string by its index:   

```{code-cell}
for i in range(len(fruit)):
  print(f'fruit[{i}] is {fruit[i]}')
```

### Loop by Item
We can also loop over the elements of a sequence directly.  This is called a **loop by item**.  Here is an example that accesses the value of each element of the `fruit` string directly by item:

```{code-cell}
for letter in fruit:
  print(letter)
```

Notice that I changed the name of the variable from `i` to `letter`, which provides more information about the value it refers to.  The variable defined in a `for` loop is called the **loop variable**.  Note that the loop variable can be any valid variable name, but it helps to choose one that lets you keep track of what it represents. In the loop by index example above, the loop variable is named `i` because it represents an index, in the loop by item example the loop variable is named `letter` because it represents a character.  

+++

Looping by item is typically simpler and less prone to bugs.  However, when you need to refer to multiple elements from a sequence in a single loop (perhaps you want to know the value of both the current element and the next element) or if you need to loop over two sequences in parallel (perhaps you want to relate a list of names to a list of phone numbers).

+++

## Updating variables

+++

You may have noticed in Lesson 1 that we assigned a value to `minutes` more than once: it is legal to make more than one assignment to the same variable.
A new assignment makes an existing variable refer to a new value (and therefore stop referring to the old value).

For example, here is an initial assignment that creates a variable.

```{code-cell}
x = 5
x
```

And here is an assignment that changes the value of a variable.

```{code-cell}
x = 7
x
```

The following figure shows what these assignments looks like in a state diagram.

```{code-cell}
from diagram import make_rebind, draw_bindings

bindings = make_rebind('x', [5, 7])
```

```{code-cell}
from diagram import diagram, adjust

width, height, x, y = [0.54, 0.61, 0.07, 0.45]
ax = diagram(width, height)
bbox = draw_bindings(bindings, ax, x, y)
# adjust(x, y, bbox)
```

The dotted arrow indicates that `x` no longer refers to `5`.
The solid arrow indicates that it now refers to `7`.

A common kind of assignment is an **update**, where the new value of
the variable depends on the old.

```{code-cell}
x = 7
```

```{code-cell}
x = x + 1
x
```

This statement means "get the current value of `x`, add one, and assign the result back to `x`."

If you try to update a variable that doesn't exist, you get an error, because Python evaluates the expression on the right before it assigns a value to the variable on the left.

```{code-cell}
%%expect NameError

z = z + 1
```

Before you can update a variable, you have to **initialize** it, usually
with a simple assignment:

```{code-cell}
z = 0
z = z + 1
z
```

Increasing the value of a variable is called an **increment**; decreasing the value is called a **decrement**.
Because these operations are so common, Python provides **augmented assignment operators** that update a variable more concisely.
For example, the `+=` operator increments a variable by the given amount.

```{code-cell}
z += 2
z
```

There are augmented assignment operators for the other arithmetic operators, including `-=` and `*=`.

+++

## `while` loops

+++

The `while` statement allows us to repeat some code an indefinite number of times. A `while` loop continues to execute the loop body 'while' some condition is satisfied, rather the 'for' a specified number of times.  Like `for` loops, the loop body is defined by indentation, unlike `for` loops, updating variables is an important component of the loop body.  Here is an example of a `while` loop that counts down from `n`:

```{code-cell}
n = 10
print(f'Starting Countdown from {n}...')
while n > 0:
  print(f'{n}')
  n = n - 1
print('Blastoff!')
```

You can almost read the while statement as if it were English. It means, “While n is greater than 0, display the value of n and then decrement n. When you get to 0, display the word Blastoff!”.  In this example, `n > 0` is the condition, lines 4-5 are the loop body.

More formally, here is the flow of execution for a while statement:
1.  Determine whether the condition is `True` or `False`.
2.  If the condition is `False`, exit the while statement and continue execution at the statement after the end of the loop body.
3.  If the condition is `True`, execute the body of the loop and then go back to step 1.

The body of the loop should update the value of one or more variables so that the condition becomes false eventually and the loop terminates. Otherwise the loop will repeat forever, which is called an **infinite loop**. An endless source of amusement for computer scientists is the observation that the directions on shampoo, “Lather, rinse, repeat”, are an infinite loop.  In the case of countdown, we can see that the loop terminates: if n is zero or negative, the loop never runs. Otherwise, n gets smaller each time through the loop, so eventually we have to get to 0.

+++

### Example: Collatz Conjecture 
For some other loops, it is not so easy to tell if they will terminate. In this example, the loop is written as a function just to clarify that `n` is a parameter of the algorithm.  For example:

```{code-cell}
def sequence(n):
    while n != 1:
        print(n)
        if n % 2 == 0:        # n is even
            n = n // 2
        else:                 # n is odd
            n = n*3 + 1
```

The condition for this loop is `n != 1`, so the loop will continue until `n` is `1`, which makes the condition `False`.

Each time through the loop, the program outputs the value of `n` and then checks whether it is even or odd. If it is even, `n` is divided by 2. If it is odd, the value of `n` is replaced with `n*3 + 1`. For example, if the argument passed to sequence is 3, the resulting values of `n` are 3, 10, 5, 16, 8, 4, 2, 1.

Since `n` sometimes increases and sometimes decreases, there is no obvious proof that `n` will ever reach `1`, or that the program terminates. For some particular values of `n`, we can prove termination. For example, if the starting value is a power of two, `n` will be even every time through the loop until it reaches `1`. You can try this for yourself by calling the function with `n=16`.

The hard question is whether we can prove that this program terminates for all positive values of `n`. So far, no one has been able to prove it or disprove it! (See http://en.wikipedia.org/wiki/Collatz_conjecture.)

+++

## Break and Continue

+++

The `break` and `continue` statements allow you to control the flow of the loop from inside the loop.  

+++

### Break

Sometimes you don't know it's time to end a loop until you get half way through the body. In that case you can use the `break` statement to jump out of the loop.  For example, suppose you want to take input from the user until they type done. You could write:

```{code-cell}
while True:
    line = input('> ')
    if line == 'done':
        break
    print(line)

print('Done!')
```

The loop condition is `True`, which is always true, so the loop runs until it hits the `break` statement.

Each time through, it prompts the user. If the user types 'done', the `break` statement exits the loop. Otherwise the program echoes whatever the user types and goes back to the top of the loop.

This way of writing while loops is useful because you check the condition anywhere in the loop (not just at the top) and you can express the stop condition affirmatively (“stop when this happens”) rather than negatively (“keep going until that happens”).

+++

### Continue
The `continue` statement is used inside a loop to skip the rest of the current iteration and immediately move on to the next iteration of the loop.  In other words it 'continues' to the next iteration of the loop.  

```{code-cell}
for i in range(5):
    if i == 2:
        continue
    print(i)
```

Notice that in the third time through the loop, when `i == 2`, the `continue` statement forced the execution to the next iteration, thus skipping the `print(i)` statement so that `2` does not appear in the output.

+++

## Nested Loops

+++

Loops can go inside loops; this is called a **nested** loop.

```{code-cell}
for i in range(3):
  for j in range(2):
    print(f'i: {i}, j: {j}')
```

In this example, the outer loop iterates three times (for `i` values 0, 1, 2). For each iteration of the outer loop, the inner loop iterates two times (for `j` values 0, 1). This results in a total of 3 * 2 = 6 print statements, showing all combinations of `i` and `j`.

+++

## Counter Algorithms

+++

Counter patterns are common uses of both `for` and `while` loops.  As the name suggests, a counter simply counts something.  Here is an example of a simple counter that counts the number of letters in `fruit`:

```{code-cell}
count = 0
for letter in fruit:
  count += 1
print(f'There are {count} letters in {fruit}')
```

The characteristic parts of a counter algorithm are; the initialization of the counter (line 1), the loop over the things being counted (line 2), and the increment of the counter (line 3).  Remember that `count += 1` is short for `count = count + 1`.  The built-in function `len` is a counter algorithm that does the same thing as our counter above.

+++

A counter algorithm can also be used to count a selection of the elements in a sequence.  Here is an example that counts the number of 'a's in `fruit`:

```{code-cell}
count = 0
for letter in fruit:
  if letter == 'a':
    count += 1
print(f"There are {count} a's in {fruit}")
```

We could write this as a function that counts the number of times a character appears in a word:

```{code-cell}
def letter_count(word, character):
  count = 0
  for letter in word:
    if letter == character:
      count += 1
  return count

word = 'Flying Circus'
character = 'i'
print(f"There are {letter_count(word, character)} {character}'s in {word}")
```

Note that this implementation of a letter counter will be case sensitive, so it will give a potentially confusing result:

```{code-cell}
word = 'Flying Circus'
character = 'c'
print(f"There are {letter_count(word, character)} {character}'s in {word}")
```

There are, of course, 2 c's in 'Circus', but because the equality operator `==` is case sensitive, so it only evaluates to `True` for the lower case 'c'.  We can fix this using `lower`, which converts a string into all lower case letters.

```{code-cell}
'Flying Circus'.lower()
```

`lower` is a **method**: a function that belongs to a value and is called by putting a dot and the method's name after the value, like `word.lower()`.  We will learn more about methods in Lesson 5.

Therefore, our `letter_count` function can now be written more generally to be case insensitive

```{code-cell}
def letter_count(word, character):
  count = 0
  for letter in word.lower():
    if letter == character:
      count += 1
  return count

word = 'Flying Circus'
character = 'c'
print(f"There are {letter_count(word, character)} {character}'s in {word}")
```

The combination of loop, a counter, and an `if` condition can count a selection of elements in any sequence.

+++

## Linear Search Algorithm

+++

A **search algorithm** is an algorithm that searches for a particular value in a collection. Here is an example of a **linear search algorithm** that iterates through each element of a sequence and returns `True` if character is contained in a word and `False` otherwise.  

```{code-cell}
def contains(word, character):
  for letter in word:
      if letter == character:
          return True
  return False
```

Here's an example where the result is `True`.

```{code-cell}
contains('banana', 'a')
```

And another where it is `False`.

```{code-cell}
contains('apple', 'z')
```

The `contains` function loops through the letters in `word` and checks each letter, one at a time. If a letter is equal to `character`, it returns `True` immediately. If it finishes the loop without finding a letter equal to `character`, then it returns `False`.

A common mistake in writing linear search algorithms is to write something like this:

```{code-cell}
def incorrect_contains(word, character):
  for letter in word:
    if letter == character:
      return True
    else:
      return False
```

Can you see what is wrong with the above algorithm?  If you can't see what is wrong, try asking an AI assistant.

+++

## The in operator
 

+++

The `contains` function we just wrote is so useful that Python has an operator that does it for us.  
The operator, `in`, checks whether an item appears in a sequence. 

+++

We can use it to check if the letter 'z' is in 'apple', or 'pizza'

```{code-cell}
'z' in 'pizza'
```

```{code-cell}
'z' in 'apple'
```

We can also use it to check if `'Cheddar'` is in our list of cheeses (remember that list of cheeses from the start of the lesson) or if `42` is in our `mixed_bag` list

```{code-cell}
'Cheddar' in cheeses
```

```{code-cell}
42 in mixed_bag
```

## Example: How many words in the English language contain the letter 'e'?

+++

As an example of the tools we have just learned, we will develop an algorithm that counts the number of words in the English language that contain the letter 'e'.  We will then generalize the algorithm into a function that counts the number of words in any list of words that contains a particular letter.

+++

First, we need a list of all the words in the English language.  The following cell downloads a word list called `words.txt` and creates a list from the content of the file.  The file is a modified version of a list collected and contributed to the public domain as part of the [Moby lexicon project](http://wikipedia.org/wiki/Moby_Project).  It then reads the file and creates a list called `words` containing each word in the file.   You are not expected to understand the code in the following cell at this point in the course, we will learn more about files later in the course.

```{code-cell}
download('https://raw.githubusercontent.com/Hamilton-at-CapU/comp115/main/datafiles/words.txt')
with open('words.txt', 'r') as f:
    words = [line.strip() for line in f]
```

You can see how many words are in the list using the `len` function.

```{code-cell}
len(words)
```

You can print a all the words in the list

```{code-cell}
print(words)
```

Now, lets use incremental development to write an algorithm that checks how many words in our list contain the letter 'e'.  Loop by item over each word in the words list and print it.

```{code-cell}
for word in words:
    print(word)
```

Now loop over each word in the list, check if it contains and 'e', if so, then print it.

```{code-cell}
for word in words:
    if 'e' in word:
        print(word)
```

You can see that only words containing an 'e' are printed.  Now, instead of printing each word, let's count them.

```{code-cell}
counter = 0
for word in words:
    if 'e' in word:
        counter += 1
print(counter)
```

Now we can put this algorithm into a function that can takes the search letter as an argument

```{code-cell}
def word_counter(words, letter):
    counter = 0
    for word in words:
        if letter in word:
            counter += 1
    return counter
```

Finally, we have a function that can tell us the number of words in the English language that contain any letter we like.  There are apparently 3451 words that contain the letter 'z'.

```{code-cell}
word_counter(words, 'z')
```

## Debugging

+++

When debugging, the `assert` statement can be very useful.  It evaluates a given expression.  If the expression is `True`, the statement does nothing.  If the expression is `False`, it raises an `AssertionError` exception, with a custom error message.   The syntax for an assert statement is 
```
assert expression, message
```
Here is an example of a simple assert statement:

```{code-cell}
x = 5
assert x > 0, "x must be positive"
# No error since x > 0 is True

assert x < 0, "x must be negative"
# Raises AssertionError: x must be negative
```

Notice that the `assert x > 0` does nothing because `x > 0` is `True`, while the `x < 0` statement prints the `"x must be negative"` message.  Assert statements are helpful when writing functions because they can be used to catch bugs early.  For example, imagine we wrote the incorrect `contains` function described earlier.  If we include a few assert statements 

```{code-cell}
def contains(word, character):
  for letter in word:
    if letter == character:
      return True
    else:
      return False

assert contains('apple','a'), "apple contains an 'a'"
assert contains('hamster', 'h'), "hamster contains an 'h'"
assert contains('banana', 'n'), "banana contains a 'b'"
```

We can see that the `'banana'` assertion fails, so there must be something wrong with our function.  It is good coding practice (at our level of coding) to include several assert statements to test each function.  How many assert statements depends on the complexity of the function, but you should be sure to have as many test cases as you need to be confident that you function works as expected.

+++

## Glossary

**loop variable:**
A variable defined in the header of a `for` loop.

**update:**
An assignment statement that give a new value to a variable that already exists, rather than creating a new variables.

**initialize:**
Create a new variable and give it a value.

**increment:**
Increase the value of a variable.

**decrement:**
Decrease the value of a variable.

**augmented assignment:**
An operator, like `+=`, that updates a variable in place, so `z += 2` means `z = z + 2`.

**counter:**
 A variable used to count something, usually initialized to zero and then incremented.

**while loop:**
A loop that repeats its body as long as a condition is true.

**infinite loop:**
A loop whose condition never becomes false, so it never ends.

**break:**
A statement that ends a loop immediately.

**continue:**
A statement that skips the rest of the current time through a loop and goes on to the next.

**nested loop:**
A loop inside the body of another loop.

**assert statement:**
A statement that checks that a condition is true and causes an `AssertionError` if it is not.

**linear search:**
A computational pattern that searches through a sequence of elements and stops when it finds what it is looking for.

**pass:**
If a test runs and the result is as expected, the test passes.

**fail:**
If a test runs and the result is not as expected, the test fails.

+++

## Exercises

```{code-cell}
# This cell tells Jupyter to provide detailed debugging information
# when a runtime error occurs. Run it before working on the exercises.

%xmode Verbose
```

### Ask an AI assistant

Here is a function called `uses_any` that checks whether a word uses any of the letters in a string. It works like `contains`, from the Linear Search section. Notice that the first `return` statement is inside the loop and the second is outside. (Run this cell: some of the exercises below use `uses_any`.)

```{code-cell}
def uses_any(word, letters):
    for letter in word.lower():
        if letter in letters.lower():
            return True
    return False
```

When people first write functions like this, it is a common error to put both `return` statements inside the loop, like this.

```{code-cell}
def uses_any_incorrect(word, letters):
    for letter in word.lower():
        if letter in letters.lower():
            return True
        else:
            return False     # INCORRECT!
```

Ask an AI assistant what's wrong with this version.

+++

### Exercise

Write a function named `uses_none` that takes a word and a string of forbidden letters, and returns `True` if the word does not use any of the forbidden letters.

Here's an outline of the function that includes two assert statements.
Fill in the function so it passes these tests, and add at least one more assert statement.

```{code-cell}
def uses_none(word, forbidden):
    """ 
    returns True if word does not use any of the letters in forbidden, False otherwise.
    """
    # add code here
    return None

# assert statements
assert uses_none('banana','xyz'), "banana does not use x, y, and z"
assert not uses_none('apple','efg'), "apple uses e"
```

```{code-cell}

```

### Exercise

Write a function called `uses_only` that takes a word and a string of letters, and that returns `True` if the word contains only letters in the string.

Here's an outline of the function that includes two assert statements.
Fill in the function so it passes these tests, and add at least one more assert statement.

```{code-cell}
def uses_only(word, available):
    """ 
    returns True if word uses only the available letters, False otherwise.
    """
    # add code here
    return None

# assert statements
assert uses_only('banana', 'ban'), "banana uses only b, a, and n"
assert not uses_only('apple', 'apl'), "apple uses e"
```

```{code-cell}

```

### Exercise

Write a function called `uses_all` that takes a word and a string of letters, and that returns `True` if the word contains all of the letters in the string at least once.

Here's an outline of the function that includes two assert statements.
Fill in the function so it passes these tests, and add at least one more assert statememt.

```{code-cell}
def uses_all(word, required):
    """ 
    returns True if word uses all required letters, False otherwise.
    """
    # add code here
    return None

# assert statements
assert uses_all('banana', 'ban'), "banana uses b, a, and n"
assert not uses_all('apple', 'api'), "apple does not use i"
```

```{code-cell}

```

### Exercise

*The New York Times* publishes a daily puzzle called "Spelling Bee" that challenges readers to spell as many words as possible using only seven letters, where one of the letters is required.
The words must have at least four letters.

For example, on the day I wrote this, the letters were `ACDLORT`, with `R` as the required letter.
So "color" is an acceptable word, but "told" is not, because it does not use `R`, and "rat" is not because it has only three letters.
Letters can be repeated, so "ratatat" is acceptable.

Write a function called `check_word` that checks whether a given word is acceptable.
It should take as parameters the word to check, a string of seven available letters, and a string containing the single required letter.
You can use the functions you wrote in previous exercises.

Here's an outline of the function that includes assert statements.
Fill in the function and then check that all tests pass.

```{code-cell}
def check_word(word, available, required):
    """ 
    returns True if a word is acceptable, False otherwise.
    """
    # add code here
    return False

# assert statements
assert check_word('color', 'ACDLORT', 'R'), "color is acceptable"
assert check_word('ratatat', 'ACDLORT', 'R'), "ratatat is acceptable"
assert not check_word('rat', 'ACDLORT', 'R'), "rat has less than four letters"
assert not check_word('told', 'ACDLORT', 'R'), "told does not use required letter R"
assert not check_word('beer', 'ACDLORT', 'R'), "beer uses unavailable letter e"
```

```{code-cell}

```

According to the "Spelling Bee" rules,

* Four-letter words are worth 1 point each.

* Longer words earn 1 point per letter.

* Each puzzle includes at least one "pangram" which uses every letter. These are worth 7 extra points!

Write a function called `word_score` that takes a word and a string of available letters and returns its score.
You can assume that the word is acceptable.

Again, here's an outline of the function with assert statements.

```{code-cell}
def word_score(word, available):
    """ 
    return the score for an acceptable word.
    """
    return 0

# assert statements
assert word_score('card', 'ACDLORT') == 1, "score for 'card' is 1"
assert word_score('color', 'ACDLORT') == 5, "score for 'color' is 5"
assert word_score('cartload', 'ACDLORT') == 15, "score for 'cartload' is 15"
```

```{code-cell}

```

When all of your functions pass their tests, use the following loop to search the word list for acceptable words and add up their scores.
It reads the words from the file `words.txt` (downloaded earlier in this lesson); you don't need to understand the file code yet, we will cover files in Lesson 6.

```{code-cell}
available = 'ACDLORT'
required = 'R'

total = 0

file_object = open('words.txt')
for line in file_object:
    word = line.strip()
    if check_word(word, available, required):
        score = word_score(word, available)
        total = total + score
        print(word, score)

print("Total score", total)
```

Visit the "Spelling Bee" page at <https://www.nytimes.com/puzzles/spelling-bee> and type in the available letters for the day. The letter in the middle is required.

I found a set of letters that spells words with a total score of 5820. Can you beat that? Finding the best set of letters might be too hard -- you have to be a realist.

+++

### Exercise

You might have noticed that the functions you wrote in the previous exercises had a lot in common.
In fact, they are so similar you can often use one function to write another.

For example, if a word uses none of a set forbidden letters, that means it doesn't use any. So we can write a version of `uses_none` like this.

```{code-cell}
def uses_none(word, forbidden):
    """
    returns True if a word avoids forbidden letters.
    """
    return not uses_any(word, forbidden)
```

There is also a similarity between `uses_only` and `uses_all` that you can take advantage of.
If you have a working version of `uses_only`, see if you can write a version of `uses_all` that calls `uses_only`.

```{code-cell}

```

### Exercise

If you got stuck on the previous question, try asking an AI assistant, "Given a function, `uses_only`, which takes two strings and checks that the first uses only the letters in the second, use it to write `uses_all`, which takes two strings and checks whether the first uses all the letters in the second, allowing repeats."

Use `assert` statements to check the answer.

```{code-cell}

```

### Exercise

Now let's see if we can write `uses_all` based on `uses_any`.

Ask an AI assistant, "Given a function, `uses_any`, which takes two strings and checks whether the first uses any of the letters in the second, can you use it to write `uses_all`, which takes two strings and checks whether the first uses all the letters in the second, allowing repeats."

If it says it can, be sure to test the result!

```{code-cell}

```

```{code-cell}
# Here's what I got from ChatGPT 4o December 26, 2024
# It's correct, but it makes multiple calls to uses_any

def uses_all(s1, s2):
    """Checks if all characters in s2 are in s1, allowing repeats."""
    for char in s2:
        if not uses_any(s1, char):
            return False
    return True
```

```{code-cell}

```

```{code-cell}

```
