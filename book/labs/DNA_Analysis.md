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

# Lab: DNA Analysis


*“The genetic code is the set of rules used by living cells to translate information encoded within genetic material (DNA sequences) into proteins.”*  Every DNA sequence is composed of **triplets of nucleotides**, called **'codons'**. Each codon determines (ie encodes) which amino acid comes next during protein synthesis. https://en.wikipedia.org/wiki/Codon

In this lab we will analyze DNA sequences.  We will represent DNA sequences as Python strings, like : 'GCTATGGAGCTT'.  Each letter (G, C, A, and T) reprsents a nucleotide base.  Each group of 3 letters is called a codon.  The "ATG" codon is a special START marker, where a protein translation begins.  Therefore, the DNA sequence above would have 4 codons: GCT, ATG, GAG, and CTT and would signal 'start protein translation' on the second codon.  There are also special STOP markers, 'TAA', 'TGA',  or 'TAG', that signals where the protein translation ends.  Note that there are three STOP markers, but only one START marker.

This Lab has two parts:
  - Part 1 covers Stings & Lists
  - Part 2 covers Files & Dictionaries

You will be given the solutions to Part 1 before you are asked to complete Part 2 so if you do not complete Part 1, you can still complete Part 2.

+++

# Part 1

In this part of the Lab you will be creating a 'translation sequence' of codons from a DNA sequence of nucleotide bases.  

+++

## Data Definitions

Use the Data Definitions listed here in your solution.

```{code-cell}
# Data Definitions
BASES = 'GCAT'  # the 4 nucleobase letters
START = 'ATG'   # the 'start' codon
STOP = ('TAA', 'TGA', 'TAG')  # the 'stop' codons
```

## Validate a DNA Sequence


For DNA sequence to be valid it must:
  1. contain only 'base' letters; G, C, A, and T
  2. have an integer number of codons (ie. have a length that is evenly divisible by 3)


Write a Boolean function that takes a single string as input and returns True iff ('iff' means 'if and only if') the string is a valid DNA sequence.  This can be done with a linear search algorithm.

```{code-cell}

```

```{code-cell}
# unit tests for is_valid_seq
assert is_valid_seq('GCTATGGAGCTT') == True
assert is_valid_seq('GCTACGGAGCT') == False  # not div. by 3
assert is_valid_seq('CATHATRATTAP') == False # not all bases
```

## Complimentary Bases

Write a Boolean function to determine if a single “base pair” is “complimentary”.  A "base pair" is any pair of base letters.  The full list of "complimentary base pairs" is: AT, TA, CG, and GC.   

```{code-cell}

```

```{code-cell}
# unit tests for complimentary_bases function
assert complimentary_bases('A','T') == True
assert complimentary_bases('T','A') == True
assert complimentary_bases('C','G') == True
assert complimentary_bases('G','C') == True
assert complimentary_bases('A','C') == False
assert complimentary_bases('G','T') == False
assert complimentary_bases('B','K') == False
assert complimentary_bases('A','A') == False
```

## Complimentary Sequences
Write a Boolean function to compare two DNA sequences and determine if they are complimentary.  Two sequences are complimentary if
  - both sequences are the same length and
  - each of the aligned base pairs are complimentary  

For example, the compliment of GCTACGGAGCTT is CGATGCCTCGAA.  Hint: think about looping by index to access both sequences at once.

```{code-cell}

```

```{code-cell}
# unit tests for complimentary_sequences function
assert complimentary_sequences('A','T') == True
assert complimentary_sequences('T','A') == True
assert complimentary_sequences('C','G') == True
assert complimentary_sequences('G','C') == True
assert complimentary_sequences('GTA','CAT') == True
assert complimentary_sequences('GCTATGGAGCTT','CGATACCTCGAA') == True
assert complimentary_sequences('GT','CAT') == False
assert complimentary_sequences('GCTATGGAGCTT','CGATGCCTCGAT') == False
```

## Extract Codons

Write a function that takes a valid DNA sequence as input and returns the list of codons in the sequence.  This is a list “accumulator” algorithm;  the solution is to accumulate the list of codons (i.e., consecutive 3-character strings) during the loop.  Hint: Use index traversal and maybe a range(min, max, step) loop iterator, then use the loop iterator to compute slice indexes.  

```{code-cell}

```

```{code-cell}
# unit tests for extract_codons function
assert extract_codons('ATG') == ['ATG',]
assert extract_codons('AAACCCGGGTTT') == ['AAA','CCC','GGG','TTT']
assert extract_codons('GCTACGGAGCTT') == ['GCT','ACG','GAG','CTT']
```

## Find the START Index

Write a function that takes a list of codons as input and returns the index of the START codon, 'ATG' (remeber there is a Data Definition for this above). If list does not contain a START marker, return None. Hint: use an index traversal loop and a string slice

```{code-cell}

```

```{code-cell}
# unit tests for find_start_index function
assert find_start_index(['ATG']) == 0
assert find_start_index(['GCT','ATG','GAG','CTT']) == 1
assert find_start_index(['GCA','TGG','AGC','ATG']) == 3
assert find_start_index(['GCA','TGG','AGC','AGG']) == None
assert find_start_index([]) == None
```

## START-STOP Sequence

Write a function named `start_to_stop_seq` that takes a sequence (list) of codons and returns a sub-sequence (list slice) that begins at the START marker and terminates with a STOP marker.  Return an empty list if no start and/or stop codons are found.  Hint: think list accumulator algorithm (using “traversal by item”) or by identifying the correct sub-sequence by extracting a slice from start to stop.  

```{code-cell}

```

```{code-cell}
# unit tests for start_to_stop_seq function
assert start_to_stop_seq(['ATG', 'CCC', 'TAA']) == ['ATG', 'CCC', 'TAA']
assert start_to_stop_seq(['ATG', 'CCC', 'TAA', 'TAG', 'ATG']) == ['ATG', 'CCC', 'TAA']
assert start_to_stop_seq(['TTT', 'TAG', 'ATG', 'CCC', 'TAA', 'TAG', 'ATG']) == ['ATG', 'CCC', 'TAA']
assert start_to_stop_seq(['TTT', 'TAG', 'GTG', 'CCC', 'TAA', 'TAG', 'ATG']) == []
assert start_to_stop_seq(['TTT', 'TAG', 'ATG', 'CCC', 'GAA', 'TGG', 'ATG']) == []
```

# Part 2

In this part of the lab you will read a DNA sequence from a file, translate each codon the sequence to the corresponding amino acid name (using a dictionary), then output the result into an output file.

+++

## Import lookup.py module

Download the *lookup.py* module using our usual download function.   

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

download('https://raw.githubusercontent.com/Hamilton-at-CapU/comp115/main/modules/lookup.py')

```

Now import the `lookup.py` module.  Note that you do not need the `.py`, just the `lookup` part of the file name.

```{code-cell}
import lookup
```

You should see the message "lookup.py has been imported, GENETIC_CODE dictionary is available." when you run the cell above.  Open lookup.py to see if you can see where this message came from.   

Can you tell what the next cell will print by looking at `lookup.py`

```{code-cell}
print(lookup.GENETIC_CODE['Alanine'])
```

The `lookup.py` file contains a dictionary named GENETIC_CODE.  The value of the GENETIC_CODE dictionary corresponding to the 'Alanine' key is `('GCT', 'GCC', 'GCA', 'GCG')`.

Pause for a moment here.  You have used many Python modules, but now you are learning how to write your own.  Writing your own modules helps keep code uncluttered and re-useable.  This is cool.  Unpause.

+++

## AMINO_ACID dictionary (also called a lookup table)

The GENETIC_CODE dictionary gives us the list of codons that corresponds to a given amino acid.  Each codon appears only once in the GENETIC_CODE dictionary. We need a dictionary that does the opposite: given a codon, translate it to its corresponding amino acid.  Write a function named `amino_acid_lookup_table()` that returns a dictionary that maps each codon onto the amino acid it encodes.

Here is a suggested structure for this algorithm:
- create an empty dictionary (this is your accumulator that you will return once you fill it)
- iterate over all entries (key, value pairs) in the GENETIC_CODE dictionary
    - iterate over all the codons listed in the value of that entry
       - add an entry to accumulator dictionary
- return the complete accumulator dictionary
 

```{code-cell}

```

```{code-cell}
# unit tests for amino_acid_lookup_table function
AMINO_ACID = amino_acid_lookup_table()
assert len(AMINO_ACID) == 64
assert AMINO_ACID['GCT'] == 'Alanine'
assert AMINO_ACID['GCC'] == 'Alanine'
assert AMINO_ACID['GCA'] == 'Alanine'
assert AMINO_ACID['GCG'] == 'Alanine'
assert AMINO_ACID['TGG'] == 'Tryptophan'
assert AMINO_ACID['ATG'] == 'START'
assert AMINO_ACID['TAA'] == 'STOP'
```

## Translate
Write a function to translate a codon sequence into an amino acid sequence.  The input is a list of codons that begin with a START signal and end with a STOP signal (like the output of `translation_seq`) and the return value is a list of the corresponding amino acids - excluding the START and STOP signals.  For example, if the input is `['ATG', 'CCC', 'GCT', 'TAA']` the ouptut would be `['Proline', 'Alanine']`.  If the input list does not start with a START and end with a STOP signal, then return an empty list.
Hint: This is a list “accumulator” algorithm, most easily solved with a full list "traversal by item" thinking.  Remeber that you already have the AMINO_ACID lookup table.

```{code-cell}

```

```{code-cell}
# unit tests for translate function
assert translate(['ATG','TAG']) == []
assert translate(['ATG', 'GCT', 'CGT', 'TGA']) == ['Alanine', 'Arginine']
assert translate(['ATG', 'GTG', 'TAC', 'AGC', 'TAA']) == ['Valine', 'Tyrosine', 'Serine']
assert translate(['GCT', 'ATG', 'GTG', 'TAC', 'AGC', 'TAA']) == []
assert translate(['ATG', 'GTG', 'TAC', 'AGC', 'TAA', 'GCT']) == []
```

## Create Output Filename

Write a function that takes a text filename (e.g. `dna.txt`) as a parameter and returns the same filename, but but with the word `-amino-acid` appended (e.g., `dna-amino-acid.txt`).  Note: This is just string processing, you are not dealing with file objects yet. You will need to split the filename at the '.' to create the new filename.  Hint: look up the `split` method for strings.

```{code-cell}

```

```{code-cell}
# unit tests for get_output_filename function
assert (get_output_filename('something.txt')) == 'something-amino-acid.txt'
assert (get_output_filename('data.csv')) == 'data-amino-acid.csv'
```

## Translate File

Write a function that takes a string parameter containing a filename, translates the first protein translation sequence found to an amino acid chain, and writes that chain to an output file.  If the DNA read from the file is not valid, then the function should return `None`. 

Here is a suggested algorithm for the function:
 - open the input file read in the DNA sequence
 - check that the sequence is valid (using your is_valid_seq function)
 - extract the codons from the sequence (using your extract_codons function)
 - extract the START to STOP slice of the sequence (using your start_to_stop_seq function)
 - translate the sub sequence to a list of amino acids (using your translate function)
 - create an output file name
 - write the list of amino acids into the output file.

Test your function with the input file `dna.txt` that is downloaded here.  Since this is primarily a side-effect function, you will need to test it manually (ie. no asserts needed).

```{code-cell}
download('https://raw.githubusercontent.com/Hamilton-at-CapU/comp115/main/datafiles/dna.txt')
```

```{code-cell}

```

## Main

Write a main function that asks the user to enter the name of an input file containing a DNA sequence (ie. `dna.txt`), creates an output file with the amino acid chain that corresponds to the first protein translation sequence, and tells the user the name of the new file.  

```{code-cell}

```

Run the main function to see if it all works.

```{code-cell}
main()
```
