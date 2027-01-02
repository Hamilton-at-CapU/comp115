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

# Sets up Python to run in your browser. It does nothing in Colab or Jupyter.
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
