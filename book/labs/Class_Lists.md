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

# Lab: Class Lists 

+++

List all the authors of your lab (your group members) and your sources of assistance (for example, Runestone, ChatGPT, etc.)

* Author(s):  

* Sources of Assistance:
  

+++

In this lab you will be writing a program that does course registration for a university.  Starting from a file named `students.txt` that contains the course enrolment for a list of students.  Your task is to write a program that prints out class list information.  

+++

## Make a Student Class

Define a class named `Student` to represent a student.  The `Student` class should have the following `attributes` and `methods`.  The attribute type is provided after the attribute name.

* Attributes
  * `name`: `str`, the student's full name
  * `courses`: `list`, a list of course names that the student is enrolled in

* Methods
  * `__init__(self, name)`: initialize the name (from parameter) and courses (empty) attributes
  * `__str__`: returns the string representation of the student name
  * `makeStudent(name, course_list)`: a static method that returns a Student object
  * `addCourses(course_list)`: adds a list of courses to the `courses` attribute
  * `isEnrolled(course_name)`: returns True iff the student is enrolled in `course_name`

```{code-cell}

```

```{code-cell}
# test the student class
test_student = Student.makeStudent('Sir Galahad', ['MATH116', 'STAT101', 'INTS110', 'COMP115', 'CHEM110'])
assert test_student.name == 'Sir Galahad'
assert test_student.courses == ['MATH116', 'STAT101', 'INTS110', 'COMP115', 'CHEM110']
assert test_student.isEnrolled('COMP115') == True
assert test_student.isEnrolled('PHYS112') == False
assert str(test_student) == 'Name: Sir Galahad'
```

## Download the `students.txt` File

As usual, just run the cell below to download the file.

```{code-cell}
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

download('https://raw.githubusercontent.com/Hamilton-at-CapU/comp115/main/datafiles/students.txt')
```

## Read the Student File
Write a function named `read_student_file` that reads a student file and returns a list of students contained in the file.  The function should take the name of the file as a parameter. 

```{code-cell}

```

```{code-cell}
# test the read_student_file function
assert len(read_student_file('students.txt')) == 42
assert read_student_file('students.txt')[0].name == 'King Arthur'
assert read_student_file('students.txt')[0].courses == ['COMP115', 'INTS110', 'MATH116', 'BIOL110', 'CHEM110']
```

## Main

Write a `main` function that uses the functions and classes above to:
   * ask the user for the name of the students file to read
   * reads the file requested by the user
   * output to the user that the file has been read and how many students there were
   * ask the user to select one of the following options
      1. print a list of student names and the number of courses the student is enrolled in
      2. print all the courses that students are enrolled in (each course should appear once)
      3. print the average number of courses per student
      4. print the average number of students per course
      5. exit
   * keep asking the user to select a choice until they select exit

```{code-cell}

```

```{code-cell}
# run main
main()

```
