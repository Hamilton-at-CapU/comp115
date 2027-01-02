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

# Defines the download() function this lesson uses.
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

print('Lesson is ready.')
```

# File IO

For most computing tasks, we are going to want to provide the program with some inputs and produce some outputs in a format that can be saved for later.  There are many ways to format input/output (I/O) files, for this course we will simply use text files - that is files filled with characters.  Text files generally have the **.txt** file extension.  You can create a text file with a text editor program, like NotePad in Windows and TextEdit in Mac.  Note that document editors, like Word and Pages, produce files with text *plus* a bunch of formatting (like font types, sizes, colours, margins, etc) so **.docx** and **.pages** documents will not be readable with the simple file I/O tools we will be using.

+++

## Locating a file

The first step in reading a file is finding it.  When you give `open` a plain file name like `'words.txt'`, Python looks for the file in the **current folder** -- the folder your program is running in. On the course website, that folder lives inside your browser's Python session: the `download` function used in these lessons saves files there, and files your program writes go there too. They disappear when you reload the page. In Colab, the current folder is shown in the 'Files' tab (the folder icon on the left side of the Colab window), and you can drag and drop files into it.

In Colab you can also read files directly from your Google Drive by "**mounting**" your Google Drive; ask an AI assistant if you want to go this route.  Please do not submit notebooks that require access to your Google Drive to run, because I will not be able to run them unless I have access to your Google Drive - and I don't want access to your Google Drive.

+++

## Writing a file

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

The sequence `\n` at the end of each string represents a **newline**, which is a special character that causes a line break. Without it, all of the questions would be on one line of the file.

The file `silly_questions.txt` now exists in the current folder (in Colab you can see it in the Files tab).  Try adding one more `outfile.write(...)` line to the code above, with the question 'What is the capital of Assyria?' (or whatever other question you would like to add), and run it again.

Next we will read the file.

+++

## Reading a file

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

+++

## Glossary

+++

**newline:**
A character that creates a line break between two parts of a string.

+++

## Exercises

```{code-cell}
# This cell tells Jupyter to provide detailed debugging information
# when a runtime error occurs. Run it before working on the exercises.

%xmode Verbose
```

The following exercises use `holygrail.txt`, the script of "Monty Python and the Holy Grail" that we used in Lesson 5.  Here is the code to download the file.

```{code-cell}
download('https://raw.githubusercontent.com/Hamilton-at-CapU/comp115/main/datafiles/holygrail.txt')
```

It is hard to tell whether a function works by testing it on a large file, because you don't know what the answer should be.  So we will also make a small file that you can check by eye.

```{code-cell}
with open('swallow.txt', 'w') as outfile:
    outfile.write('ARTHUR:  The swallow may fly south!\n')
    outfile.write('GUARD:  The swallow?\n')
    outfile.write('ARTHUR:  Yes, the swallow.\n')
```

### Ask an AI assistant

In this lesson we used two modes to open files, `'r'` and `'w'`.
Ask an AI assistant, "What happens in Python if I open a file that already exists with mode 'w'? How is mode 'a' different?"

Then ask, "What happens in Python if I try to read a file that doesn't exist?"  Try it, and see if you get the error message you expect.

+++

### Exercise: Count the lines

Write a function called `count_lines` that takes a file name as a parameter and returns the number of lines in the file.

```{code-cell}

```

You can use these assert statements to test your function.

```{code-cell}
assert count_lines('swallow.txt') == 3
assert count_lines('holygrail.txt') == 1114
```

### Exercise: Save a character's lines

In Lesson 5 we made a list of the lines spoken by one character.  This time, we will save them in a new file.

Write a function called `save_character_lines` that takes three parameters: the name of the file to read, the name of a character, and the name of the file to write.  It should write every line spoken by that character to the new file.

Hint: Each line that you read from a file already ends with a newline, `\n`, so you don't need to add another one when you write it.

```{code-cell}

```

You can use this code to test your function.  It should print Arthur's two lines.

```{code-cell}
save_character_lines('swallow.txt', 'Arthur', 'arthur.txt')
print(open('arthur.txt').read())
```

Now use your function to save all of Arthur's lines from `holygrail.txt`.

```{code-cell}

```

### Exercise: Unique words

How many different words are in the script of "Monty Python and the Holy Grail"?

Write a function called `unique_words` that takes a file name as a parameter and returns a **set** of all the words in the file.

`Swallow`, `swallow` and `swallow!` should all count as the same word, so before you add a word to the set, convert it to lowercase and remove the punctuation from both ends.  The `string` module has a string of punctuation characters that you can use with the `strip()` method, like this.

```{code-cell}
import string

'Swallow!'.lower().strip(string.punctuation)
```

Some "words" in the script, like `--`, are nothing but punctuation.  When you strip them you are left with an empty string, `''`, which should not be in your set.

```{code-cell}

```

You can use these assert statements to test your function.

```{code-cell}
assert unique_words('swallow.txt') == {'arthur', 'the', 'swallow', 'may', 'fly', 'south', 'guard', 'yes'}
assert '' not in unique_words('holygrail.txt')
```

Now find the number of unique words in `holygrail.txt`.  It should be around 1,700.

```{code-cell}

```

### Exercise: Word counter

In this exercise, you will count how many times each word appears in a file, and save the counts in another file.

First, write a function called `count_words` that takes a file name as a parameter and returns a **dictionary** that maps from each word in the file to the number of times it appears.  Clean up each word in the same way that you did in the previous exercise.

Hint: `count_words` is similar to the `value_counts` function in Lesson 6, but it counts words instead of letters.

```{code-cell}

```

You can use these assert statements to test your function.

```{code-cell}
assert count_words('swallow.txt') == {'arthur': 2, 'the': 3, 'swallow': 3, 'may': 1, 'fly': 1, 'south': 1, 'guard': 1, 'yes': 1}
assert len(count_words('holygrail.txt')) == len(unique_words('holygrail.txt'))
```

Next, write a function called `write_counts` that takes a dictionary of word counts and the name of an output file.  It should write one line for each word, containing the word and its count separated by a space, like `swallow 3`.  Write the words in alphabetical order.

Hint: You can use the `sorted()` function to loop through the keys of a dictionary in alphabetical order.

```{code-cell}

```

You can use this code to test your function.  The first line should be `arthur 2` and the last line should be `yes 1`.

```{code-cell}
write_counts(count_words('swallow.txt'), 'swallow_counts.txt')
print(open('swallow_counts.txt').read())
```

Now use your functions to count the words in `holygrail.txt` and save the counts in a file called `holygrail_counts.txt`.

```{code-cell}

```

Finally, read `holygrail_counts.txt` and print the first 20 lines to check that it worked.  Don't be surprised if they are all numbers, digits come before letters in alphabetical order.

```{code-cell}

```
