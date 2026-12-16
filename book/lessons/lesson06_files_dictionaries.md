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

# Dictionaries, Sets, and Files

A **collection** is an object that contains other objects.  You can think of it like the English word collection, a car collection is a bunch of cars, a toy collection is a bunch of toys.  We have seen several build-in collection types in Python, including lists, tuples, and strings.  These are all sequence type collections, whose elements have a specific order that are accessed by an integer value index.  This lesson introduces two **unordered** collection types, dictionaries and sets:

*   **Dictionary**: Unordered and mutable collection whose elements are key-value pairs, where the keys are unique and hashable.  Dictionary syntax has comma-separated `key`:`value` pairs enclosed in curly brackets `{}`, like `{'a':1, 'b':2, 'c':3}` .

*   **Set**: Unorderd and mutable collection of unique, hashable elements.  Set syntax has elements enclosed in curly brackets `{}`, like `{1, 2, 3}`.


We have seen the meanings of ordered and mutable in the previous lesson, but hashable is a new concept in this lesson.  

A **hashable** object has a permanent, unchanging 'fingerprint' (called a hash value).  For example, a person's name is not a hash value because you can change it.  A person's Social Insurance Number is more like a hash value because it does not change over you lifetime.  Tuples and strings are hashable objects because they are immutable, while a list is not a hashable object because it is mutable.  

In addition to covering dictionaries and sets in detail, this lesson with cover input and output (I/O) files.  Files are not inherently related to dictionaries and sets, they are included in this lesson because they are not large enough a topic to warrant their own lesson.

+++

## Dictionaries

+++

A **dictionary** is like a list, but more general.
In a list, the indices have to be integers; in a dictionary they can be (almost) any type.
For example, suppose we make a list of number words, like this.

```{code-cell}
alist = ['zero', 'one', 'two']
```

We can use an integer as an index to get the corresponding word.

```{code-cell}
alist[1]
```

But suppose we want to go in the other direction, and look up a word to get the corresponding integer.
We can't do that with a list, but we can with a dictionary.
We'll start by creating an empty dictionary and assigning it to `numbers`.

```{code-cell}
numbers = {}
numbers
```

The curly braces, `{}`, represent an empty dictionary.
To add items to the dictionary, we'll use square brackets.

```{code-cell}
numbers['zero'] = 0
```

This assignment adds to the dictionary an **item**, which represents the association of a **key** and a **value**.
In this example, the key is the string `'zero'` and the value is the integer `0`.
If we display the dictionary, we see that it contains one item, which contains a key and a value separated by a colon, `:`.

```{code-cell}
numbers
```

We can add more items like this.

```{code-cell}
numbers['one'] = 1
numbers['two'] = 2
numbers
```

Now the dictionary contains three items.

To look up a key and get the corresponding value, we use the square bracket operator.

```{code-cell}
numbers['two']
```

If the key isn't in the dictionary, we get a `KeyError`.

```{code-cell}
%%expect KeyError
numbers['three']
```

We can avoid the risk of a KeyError by using the `get()` method

```{code-cell}
numbers.get('three')
```

which (by default) returns `None` if the key does not exist.  The `get()` method can also be used with an additional argument that specifies the default return value if the key does not exist

```{code-cell}
numbers.get('three', 'key not found')
```

The `len` function works on dictionaries; it returns the number of items.

```{code-cell}
len(numbers)
```

In mathematical language, a dictionary represents a **mapping** from keys to values, so you can also say that each key "maps to" a value.
In this example, each number word maps to the corresponding integer.

The following figure shows the state diagram for `numbers`.

```{code-cell}
from diagram import make_dict, Binding, Value

d1 = make_dict(numbers, dy=-0.3, offsetx=0.37)
binding1 = Binding(Value('numbers'), d1)
```

```{code-cell}
from diagram import diagram, adjust, Bbox

width, height, x, y = [1.83, 1.24, 0.49, 0.85]
ax = diagram(width, height)
bbox = binding1.draw(ax, x, y)
# adjust(x, y, bbox)
```

A dictionary is represented by a box with the word "dict" outside and the items inside.
Each item is represented by a key and an arrow pointing to a value.
The quotation marks indicate that the keys here are strings, not variable names.

+++

### creating a dictionary

In the previous section we created an empty dictionary and added items one at a time using the bracket operator.
Instead, we could have created the dictionary all at once like this.

```{code-cell}
numbers = {'zero': 0, 'one': 1, 'two': 2}
```

Each item consists of a key and a value separated by a colon.
The items are separated by commas and enclosed in curly braces.

Another way to create a dictionary is to use the `dict` function.
We can make an empty dictionary like this.

```{code-cell}
empty = dict()
empty
```

And we can make a copy of a dictionary like this.

```{code-cell}
numbers_copy = dict(numbers)
numbers_copy
```

It is often useful to make a copy before performing operations that modify dictionaries because dictionaries are mutable.  We can change the value associated to a key like this.

```{code-cell}
numbers['two'] = 10
numbers
```

### accessing all keys and values

+++

To access a 'list' of all the keys and values of a dictionary, you can use the `keys()`, and `values()` methods.

```{code-cell}
numbers.keys()
```

```{code-cell}
numbers.values()
```

You may have noticed that the returned objects look like lists, but are in fact `dict_keys`, and `dict_values`.  These `dict_` objects are techincally not lists, but they act like lists for everything we will do in this course.  If you really want, you can cast them into lists using the `list()` function

```{code-cell}
list(numbers.keys())
```

If you want to access the keys and values together, you can use the `items()` method that returns a 'list' of tuples corresponding to the `(key, value)` pairs in the dictionary

```{code-cell}
numbers.items()
```

### the in operator

The `in` operator works on dictionaries, too; it tells you whether something appears as a **key** in the dictionary.

```{code-cell}
'one' in numbers
```

The `in` operator does *not* check whether something appears as a value.

```{code-cell}
1 in numbers
```

To see whether something appears as a value in a dictionary, you can use the `values()` method

```{code-cell}
1 in numbers.values()
```

## Example: a letter counter

+++

Suppose you are given a string and you want to count how many times each letter appears.
A dictionary is a good tool for this job.
We'll start with an empty dictionary.

```{code-cell}
counter = {}
```

As we loop through the letters in the string, suppose we see the letter `'a'` for the first time.
We can add it to the dictionary like this.

```{code-cell}
counter['a'] = 1
```

The value `1` indicates that we have seen the letter once.
Later, if we see the same letter again, we can increment the counter like this.

```{code-cell}
counter['a'] += 1
```

Now the value associated with `'a'` is `2`, because we've seen the letter twice.

```{code-cell}
counter
```

The following function uses these features to count the number of times each letter appears in a string.

```{code-cell}
def value_counts(astring):
    counter = {}
    for letter in astring:
        if letter not in counter:
            counter[letter] = 1
        else:
            counter[letter] += 1
    return counter
```

Each time through the loop, if `letter` is not in the dictionary, we create a new item with key `letter` and value `1`.
If `letter` is already in the dictionary we increment the value associated with `letter`.

Here's an example.

```{code-cell}
counter = value_counts('brontosaurus')
counter
```

The items in `counter` show that the letter `'b'` appears once, `'r'` appears twice, and so on.

+++

## Looping and dictionaries

+++

If you use a dictionary in a `for` statement, it traverses the keys of the dictionary.
To demonstrate, let's make a dictionary that counts the letters in `'banana'`.

```{code-cell}
counter = value_counts('banana')
counter
```

The following loop prints the keys, which are the letters.

```{code-cell}
for key in counter:
    print(key)
```

To print the values, we can use the `values` method.

```{code-cell}
for value in counter.values():
    print(value)
```

To print the keys and values, we can loop through the keys and look up the corresponding values.

```{code-cell}
for key in counter:
    value = counter[key]
    print(key, value)
```

Alternatively, you can use the `items()` method

```{code-cell}
for key, value in counter.items():
    print(key, value)
```

Notice that this loop updates *both* the key and the value variables each iteration as it loops over the (key, value) pairs returned by the `items()` method.

+++

## Lists and Tuples with Dictionaries

+++

You can put a list in a dictionary as a value.
For example, here's a dictionary that maps from the number `4` to a list of four letters.

```{code-cell}
a_dict = {4: ['r', 'o', 'u', 's']}
a_dict
```

But you can't put a list in a dictionary as a key.
Here's what happens if we try.

```{code-cell}
%%expect TypeError
letters = list('abcd')
a_dict[letters] = 4
```

I mentioned earlier that dictionaries use hash tables, and that means that the keys have to be **hashable**.

A **hash** is a function that takes a value (of any kind) and returns an integer.
Dictionaries use these integers, called hash values, to store and look up keys.
This system only works if a key is immutable, so its hash value is always the same.
But if a key is mutable, its hash value could change, and the dictionary would not work.
That's why keys have to be hashable, and why mutable types like lists aren't hashable.

Since dictionaries are mutable, they are not hashable, therefore they can't be used as dictionary keys.  But they *can* be used as values.

+++

Tuples, on the other hand, can be used as keys because they are immutable and thus hashable.

```{code-cell}
b_dict = {}
letters = tuple('abcd')
b_dict[letters] = 42
b_dict
```

## Using Zip to make a dictionary

+++

`zip` is a handy built-in function that takes two or more sequences and returns a **zip object**, so-called because it pairs up the elements of the sequences like the teeth of a zipper.  We will use it here to quickly build a dictionary from two lists.

Image you have two lists, one being a list of food items, the other being a list of the prices of those items.

```{code-cell}
foods = ["burger", "fries", "coke", "pizza", "elderberry"]
prices = [8.90, 2.50, 1.25, 5.50, 1.20]
```

Let's `zip` them together, to make a 'menu'.  I will also cast the zipped object into a list to make using it easier in the future.

```{code-cell}
menu = list(zip(foods, prices))
menu
```

We can loop through the menu

```{code-cell}
for food, price in menu:
    print(food, price)
```

Or use it to make a dictionary

```{code-cell}
price = dict(menu)
price['fries']
```

## Inverting a dictionary

Suppose you want to invert a dictionary so you can look up a value and get the corresponding key.
For example, if you have a word counter that maps from each word to the number of times it appears, you could make a dictionary that maps from integers to the words that appear that number of times.

But there's a problem -- the keys in a dictionary have to be unique, but the values don't. For example, in a word counter, there could be many words with the same count.

So one way to invert a dictionary is to create a new dictionary where the values are lists of keys from the original.
As an example, let's count the letters in `parrot`.

```{code-cell}
d =  value_counts('parrot')
d
```

If we invert this dictionary, the result should be `{1: ['p', 'a', 'o', 't'], 2: ['r']}`, which indicates that the letters that appear once are `'p'`, `'a'`, `'o'`, and `'t'`, and the letter than appears twice is `'r'`.

The following function takes a dictionary and returns its inverse as a new dictionary.

```{code-cell}
def invert_dict(d):
    new = {}
    for key, value in d.items():
        if value not in new:
            new[value] = [key]
        else:
            new[value].append(key)
    return new
```

The `for` statement loops through the keys and values in `d`.
If the value is not already in the new dictionary, it is added and associated with a list that contains a single element.
Otherwise it is appended to the existing list.

We can test it like this:

```{code-cell}
invert_dict(d)
```

And we get the result we expected.

This is the first example we've seen where the values in the dictionary are lists.
We will see more!

+++

## Sets

+++

A **set** is a collection of unique elements.  The primary difference between a list and a set, is that a set can not have duplicate objects and each object in a set must be hashable (ie. immutable).  You can initialize a set by enclosing a list or tuple of objects in curly braces 

```{code-cell}
a_set = {1, 2, 3, 4, 4, 4}
a_set
```

Notice that while the original list had three 4's, the set only has one because duplicates are removed when the set is created.  You can also initialize a set with the `set()` function

```{code-cell}
another_set = set('banana')
another_set
```

This set initialized by a string only contains `a`, `b`, and `n` because those are all the unique characters in `banana`.  If you want to have strings as elements of a set, they need to be included in a list or tuple

```{code-cell}
yet_another_set = set(['abracadabra', 'magic', 'banana'])
yet_another_set
```

Did you notice that the order of the abracadabra magic banana changed to abracadabra banana magic?  This is because sets are unordered and means that we can not access elements using an index

```{code-cell}
%%expect TypeError
yet_another_set[1]
```

An object that is 'not subscriptable' means that it does not have elements that can be accessed with an index.  The word 'subcriptable' comes from the mathematical meaning of subscript; as in, '$x_i$ is the $i^{th}$ value of $x$'

+++

The elements of a set must be hashable/immutable, so lists can not be elements of a set.

```{code-cell}
%%expect TypeError
set_of_lists = set([[1, 2], [3, 4]])
set_of_lists
```

but tuples can be elements of a set because they are immutable

```{code-cell}
set_of_tuples = set([(1, 2), (3, 4)])
set_of_tuples
```

you can add a single element to a set using the `add()` method

```{code-cell}
set_of_tuples.add((5, 6))
set_of_tuples
```

you can add a list of elements to a set using the `update()` method

```{code-cell}
set_of_tuples.update([(7, 8), (9, 10)])
set_of_tuples
```

### set operators and methods

```{code-cell}
pet_animals = {"dog", "cat", "hamster", "parrot"}
farm_animals = {"cow", "chicken", "goat", "dog", "cat"}
```

The **union** of two sets is a new set that contains all the elements from both sets.  The union operator is the `|` symbol, the union method is `union()`.

```{code-cell}
pet_animals | farm_animals
```

```{code-cell}
pet_animals.union(farm_animals)
```

The **intersection** of two sets is a new set that contains only the elements common to both sets.  The intersection operator symbol is `&`, the intersection method is `intersection()`

```{code-cell}
pet_animals & farm_animals
```

```{code-cell}
pet_animals.intersection(farm_animals)
```

The **difference** between two sets is the new set that contains elements that are in the first, but not in the second.  The difference operator symbol is `-`, and the difference method is `difference()`

```{code-cell}
pet_animals - farm_animals
```

```{code-cell}
pet_animals.difference(farm_animals)
```



+++

## Files

+++

For most computing tasks, we are going to want to provide the program with some inputs and produce some outputs in a format that can be saved for later.  There are many ways to format input/output (I/O) files, for this course we will simply use text files - that is files filled with characters.  Text files generally have the **.txt** file extension.  You can create a text file with a text editor program, like NotePad in Windows and TextEdit in Mac.  Note that document editors, like Word and Pages, produce files with text *plus* a bunch of formatting (like font types, sizes, colours, margins, etc) so **.docx** and **.pages** documents will not be readable with the simple file I/O tools we will be using.

+++

### locating a file

The first step in reading a file is finding it.  Since these lessons are in Colab, we will focus on file locations in Colab.  The default location for Colab to look for a file is in the 'Files' tab, which you can open using the file folder icon on the left side of your Colab window ![Screenshot 2024-10-30 at 10.25.06 AM.png](data:image/png;base64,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). You can drag and drop files into this window to access them in your program.

You can also read files directly from your Google Drive in Colab by "**mounting**" your Google Drive.  If you want to got this route, ask Gemini to help you.  While you are welcome to use this method for your worksheets, please do not submit notebooks that require access to your Google Drive to run because I will not be able to run it unless I have access to your Google Drive - and I don't want access to your Google Drive.

+++

### writing a file

To write a file using Python, we first open it with the **open()** function, then we write to it with the **write()** method, then we close it with the **close()** method.  

In the code below, we open a file called `silly_questions.txt` using the open() function that takes the file name and `'w'` as parameters, write some text to the file, then close the file.  Note that the open() function returns an object that I call `outfile`, then write and close are methods that are invoked on `outfile`.  

It is common for beginner programmers to confuse the file name with the file object.  In this case, `outfile` is the file object, `silly_questions.txt` is the file name (a string).

```{code-cell}
outfile = open('silly_questions.txt', 'w')
outfile.write('What is your name?\n')
outfile.write('What is your quest?\n')
outfile.write('What is your favourite colour?\n')
outfile.write('What is the airspeed velocity of an unladen swallow?\n')
outfile.close()
```

You should now be able to see the file 'silly_questions.txt' in the file tab on the left side of you Colab window.  Open it and add the following line, 
'What is the capital of Assyria?' (or whatever other question you would like to add)

Next we will read the file.

+++

### reading a file

To read a file, open it with the **`open()`** function with the file name and `'r'` as parameters, read it with the **`read()`** method, then close it with the **`close()`** method.

Use the `'r'` parameter when opening a file for 'reading'.

Use the `'w'` parameter when opening a file for 'writing'.

```{code-cell}
infile = open('silly_questions.txt', 'r')
contents = infile.read()
infile.close()

print(contents)
```

The `read()` method reads the entire file in at once, returning the contents of the file as a single string object.  This is not efficient for large files, so there is a **`readline()`** method that reads just one line at a time.

```{code-cell}
infile = open('silly_questions.txt', 'r')
line1 = infile.readline()
line2 = infile.readline()
line3 = infile.readline()
line4 = infile.readline()
infile.close()

print(line3)
```

We can put `readline()` into a `for` loop.  Notice that the `for` loop in this case is treating the file object, `infile`, like a collection of lines.  It loops through each line in the file in the same way that you might loop through the elements of a list.

```{code-cell}
infile = open('silly_questions.txt', 'r')
for line in infile:
    print(line)
infile.close()
```

Notice that we always need to close the file.  Since we very rarely want open a file and not close it, Python has the `with` statement that will automatically close the file when the code block (ie. indentation) ends.

```{code-cell}
with open('silly_questions.txt', 'r') as infile:
    for line in infile:
        print(line)
```

## Example: Searching for Reversible Words

+++

Find all the pairs of words in the English language where one is the reverse of another -- like `stressed` and `desserts`.  To do this, use the `words.txt` file and write a file containting all the word pairs.  We will do this using two different algorithms to demonstrate that the algorithm you use can impact the performance of your program.

+++

Start by downloading the `words.txt` file.  Note that the `download()` function will add the `words.txt` file to your Colab session, equivalent to dragging and dropping the file into the Files tab in Colab.

```{code-cell}
download('https://raw.githubusercontent.com/Hamilton-at-CapU/comp115/main/datafiles/words.txt')
```

Then read the `words.txt` file into a list.

```{code-cell}
word_file = open('words.txt')
words = word_file.read()   
word_list = words.split()
len(word_list)
```

Note that the code above could be accomplished in a more compact way.

```{code-cell}
word_list = open('words.txt').read().split()
len(word_list)
```

Now that we have the word list read from the `words.txt` file, let's search for palindromes using three different algorithms.

+++

### Option 1. A Slow Algorithm

+++

In this algorithm we will:
 * loop over each word in word_list
    * if the reversed word is `in` the word_list, save it to a tuple

Notice that this algorithm applies the `in` operator to the word list for each word in the word list.

+++

Start with the `reverse_word` function from last lesson.

```{code-cell}
def reverse_word(word):
    """Return the reversed version of a word."""
    return ''.join(reversed(word))
```

The following function loops through the words in the list.
For each word, it reverses the letters and then checks whether the reversed word is in the word list.

```{code-cell}
def too_slow():
    reversible_words = []
    for word in word_list:
        if reverse_word(word) in word_list:
            reversible_words.append( (word, reverse_word(word)) )
    return reversible_words
```

This function takes more than a minute to run.
The problem is that the `in` operator checks the words in the list one at a time, starting at the beginning.
If it doesn't find what it's looking for -- which happens most of the time -- it has to search all the way to the end.

To measure how long a function takes, we can use `%time` which is one of Jupyter's "built-in magic commands".
These commands are not part of the Python language, so they might not work in other development environments.

```{code-cell}
%time too_slow()
```

And the `in` operator is inside the loop, so it runs once for each word.
Since there are more than 100,000 words in the list, and for each one we check more than 100,000 words, the total number of comparisons is the number of words squared -- roughly -- which is almost 13 billion. 

```{code-cell}
len(word_list)**2
```

### Option 2. A Fast Algorithm with a Dictionary

+++

We can make this function much faster with a dictionary.  The items in a Python dictionary are stored in a **hash table**, which is a way of organizing data that has a remarkable property: the `in` operator takes about the same amount of time no matter how many items are in the dictionary.  That makes it possible to write some remarkably efficient algorithms.

The following loop creates a dictionary that contains the words as keys.

```{code-cell}
word_dict = {}
for word in word_list:
    word_dict[word] = 1
```

The values in `word_dict` are all `1`, but they could be anything, because we won't ever look them up -- we will only use this dictionary to check whether a key exists.

Now here's a version of the previous function that replaces `word_list` with `word_dict`.

```{code-cell}
def much_faster():
    reversible_words = []
    for word in word_dict:
        if reverse_word(word) in word_dict:
            reversible_words.append( (word, reverse_word(word)) )
    return reversible_words
```

This function takes less than one hundredth of a second, so it's about 10,000 times faster than the previous version.

+++

In general, the time it takes to find an element in a list is proportional to the length of the list.
The time it takes to find a key in a dictionary is almost constant -- regardless of the number of items.

```{code-cell}
%time much_faster()
```

```{code-cell}
reversible_words = much_faster()
len(reversible_words)
```

### A Note on Acculating Lists

+++

For many programming tasks, it is useful to loop through one list or dictionary while building another.
Both the fast and slow examples above use this technique:

* initialize an empty list of `reversible_words`

* make a loop over the full word list, if `word` is a reversible, we append it to the end of `reversible_words`.

* when the loop ends, `reversible_words` is a list of reversible words.

In this loop, `reversible_words` is used as an **accumulator**, which is a variable that collects or accumulates data during a computation.  Looping through a list like this, selecting some elements and omitting others, is called **filtering**.

+++

### Removing duplicates

+++

You may have noticed that non-palindrome words are duplicated in the list, like `('ah', 'ha')` and `('ha', 'ah')`.  

```{code-cell}
('ah', 'ha') in reversible_words
```

```{code-cell}
('ha', 'ah') in reversible_words
```

To remove these duplicates we can use `sets`.  The following function removes the duplicates by:
 * initializing an empty set
 * loop over each pair of words 
   * sort the word pair (so that the pair will be in alphabetical order)
   * add the alphabetized word pair to the set

```{code-cell}
def remove_duplicates(pairs):
    """Remove duplicates from a list of pairs."""
    unique_pairs = set()
    for pair in pairs:
        unique_pairs.add( tuple(sorted(pair)) )
    return unique_pairs
```

```{code-cell}
unique_reverse_words = remove_duplicates(reversible_words)
len(unique_reverse_words)
```

Note that we have removed almost half of the word pairs from the list.

+++

Finally, we can write the reversible words to a file.

```{code-cell}
with open('reversible_words.txt', 'w') as outfile:
    for word1, word2 in unique_reverse_words:
        outfile.write(f"{word1} {word2}\n")
```

You should now be able to see the `reversible_words.txt` file.  Did you notice that it is not alphabetized?  Do you know why not?  It is because sets are not ordered collections, so the original alphabetization of our word list got lost when we converted it to sets.

+++

## Debugging

+++

As you work with bigger datasets it can become unwieldy to debug by printing and checking the output by hand. Here are some suggestions for debugging large datasets:

1.  Scale down the input: If possible, reduce the size of the dataset. For example if the
    program reads a text file, start with just the first 10 lines, or
    with the smallest example you can find. You can either edit the
    files themselves, or (better) modify the program so it reads only
    the first `n` lines. If there is an error, you can reduce `n` to the smallest value where the error occurs. As you find and correct errors, you can increase `n` gradually.

+++

2. Check summaries and types: Instead of printing and checking the entire dataset, consider
    printing summaries of the data -- for example, the number of items in
    a dictionary or the total of a list of numbers. A common cause of runtime errors is a value that is not the right type. For debugging this kind of error, it is often enough to print the type of a value.

+++

3. Write self-checks: Sometimes you can write code to check for errors automatically. For
    example, if you are computing the average of a list of numbers, you
    could check that the result is not greater than the largest element
    in the list or less than the smallest. This is called a "sanity
    check" because it detects results that are "insane". Another kind of check compares the results of two different computations to see if they are consistent. This is called a "consistency check".

+++

4. Format the output: Formatting debugging output can make it easier to spot an error. A tool you might find useful is the `pprint` module, which provides a `pprint` function that displays built-in types in a more human-readable format (`pprint` stands for "pretty print"). Again, time you spend building scaffolding can reduce the time you spend debugging.

+++

## Glossary

+++

**dictionary:**
 An object that contains key-value pairs, also called items.

**item:**
 In a dictionary, another name for a key-value pair.

**key:**
 An object that appears in a dictionary as the first part of a key-value pair.

**value:**
 An object that appears in a dictionary as the second part of a key-value pair. This is more specific than our previous use of the word "value".

**mapping:**
  A relationship in which each element of one set corresponds to an element of another set.

**hash table:**
A collection of key-value pairs organized so that we can look up a key and find its value efficiently.

**hashable:**
 Immutable types like integers, floats and strings are hashable.
 Mutable types like lists and dictionaries are not.

**hash function:**
A function that takes an object and computes an integer that is used to locate a key in a hash table.

**accumulator:**
 A variable used in a loop to add up or accumulate a result.

**filtering:**
Looping through a sequence and selecting or omitting elements.

**set:**
 An unordered collection of unique elements.

+++

## Exercises

```{code-cell}
# This cell tells Jupyter to provide detailed debugging information
# when a runtime error occurs. Run it before working on the exercises.

%xmode Verbose
```

### Ask a virtual assistant

In this chapter, I said the keys in a dictionary have to be hashable and I gave a short explanation. If you would like more details, ask a virtual assistant, "Why do keys in Python dictionaries have to be hashable?"

In [a previous section](section_dictionary_in_operator), we stored a list of words as keys in a dictionary so that we could use an efficient version of the `in` operator.
We could have done the same thing using a `set`, which is another built-in data type.
Ask a virtual assistant, "How do I make a Python set from a list of strings and check whether a string is an element of the set?"

+++

### Exercise

Dictionaries have a method called `get` that takes a key and a default value. 
If the key appears in the dictionary, `get` returns the corresponding value; otherwise it returns the default value.
For example, here's a dictionary that maps from the letters in a string to the number of times they appear.

```{code-cell}
counter = value_counts('brontosaurus')
```

If we look up a letter that appears in the word, `get` returns the number of times it appears.

```{code-cell}
counter.get('b', 0)
```

If we look up a letter that doesn't appear, we get the default value, `0`.

```{code-cell}
counter.get('c', 0)
```

Use `get` to write a more concise version of `value_counts`.
You should be able to eliminate the `if` statement.

+++

### Exercise

What is the longest word you can think of where each letter appears only once?
Let's see if we can find one longer than `unpredictably`.

Write a function named `has_duplicates` that takes a sequence -- like a list or string -- as a parameter and returns `True` if there is any element that appears in the sequence more than once.

```{code-cell}

```

```{code-cell}
assert has_duplicates('banana') == True
assert has_duplicates('ambidextrously') == False
assert has_duplicates([1, 2, 2]) == True
assert has_duplicates([1, 2, 3]) == False
```

You can use this loop to find the longest words with no repeated letters.

```{code-cell}
no_repeats = []

for word in word_list:
    if len(word) > 12 and not has_duplicates(word):
        no_repeats.append(word)
        
no_repeats
```

### Exercise

Write a function called `find_repeats` that takes a dictionary that maps from each key to a counter, like the result from `value_counts`.
It should loop through the dictionary and return a list of keys that have counts greater than `1`.
You can use the following outline to get started.

```{code-cell}
def find_repeats(counter):
    """Makes a list of keys with values greater than 1.
    
    counter: dictionary that maps from keys to counts
    
    returns: list of keys
    """
    return []
```

```{code-cell}

```

You can use the following examples to test your code.
First, we'll make a dictionary that maps from letters to counts.

```{code-cell}
counter1 = value_counts('banana')
counter1
```

The result from `find_repeats` should be `['a', 'n']`.

```{code-cell}
repeats = find_repeats(counter1)
repeats
```

Here's another example that starts with a list of numbers.
The result should be `[1, 2]`.

```{code-cell}
counter1 = value_counts([1, 2, 3, 2, 1])
repeats = find_repeats(counter1)
repeats
```

### Exercise

Suppose you run `value_counts` with two different words and save the results in two dictionaries.

```{code-cell}
counter1 = value_counts('brontosaurus')
counter2 = value_counts('apatosaurus')
```

Each dictionary maps from a set of letters to the number of times they appear.
Write a function called `add_counters` that takes two dictionaries like this and returns a new dictionary that contains all of the letters and the total number of times they appear in either word.

There are many ways to solve this problem.
Once you have a working solution, consider asking a virtual assistant for different solutions.

```{code-cell}

```

```{code-cell}

```

### Exercise

A word is "interlocking" if we can split it into two words by taking alternating letters.
For example, "schooled" is an interlocking word because it can be split into "shoe" and "cold".

To select alternating letters from a string, you can use a slice operator with three components that indicate where to start, where to stop, and the "step size" between the letters.

In the following slice, the first component is `0`, so we start with the first letter.
The second component is `None`, which means we should go all the way to the end of the string.
And the third component is `2`, so there are two steps between the letters we select.

```{code-cell}
word = 'schooled'
first = word[0:None:2]
first
```

Instead of providing `None` as the second component, we can get the same effect by leaving it out altogether.
For example, the following slice selects alternating letters, starting with the second letter.

```{code-cell}
second = word[1::2]
second
```

Write a function called `is_interlocking` that takes a word as an argument and returns `True` if it can be split into two interlocking words.

```{code-cell}

```

You can use the following loop to find the interlocking words in the word list.

```{code-cell}
for word in word_list:
    if len(word) >= 8 and is_interlocking(word):
        first = word[0::2]
        second = word[1::2]
        print(word, first, second)
```

[Think Python: 3rd Edition](https://allendowney.github.io/ThinkPython/index.html)

Copyright 2024 [Allen B. Downey](https://allendowney.com), modified by Andrew Hamilton (2026)

Code license: [MIT License](https://mit-license.org/)

Text license: [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-nc-sa/4.0/)

+++
