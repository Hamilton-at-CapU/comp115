"""Convert the student workbooks into MyST Markdown pages for the course website.

Run from the repository root:

    python workflow/notebooks_to_myst.py

Reads   workbooks/lessons/*.ipynb and workbooks/labs/*.ipynb (solutions already removed)
Writes  book/lessons/*.md and book/labs/*.md

lesson00_introduction.ipynb is skipped: it became the home page, book/index.md,
which is edited by hand.

The pages are MyST Markdown notebooks: prose is plain Markdown and each code cell is a
```{code-cell} python3``` block that students can run in the browser.

Changes made on the way:
  * the "Open in Colab" badge cell is dropped (the site has its own Run buttons);
  * Colab/Jupyter cell metadata is dropped, except tags;
  * the `download()` helper is replaced with a version that also works in the browser
    (Pyodide cannot open network sockets, so urllib cannot download files there);
  * download URLs point at raw.githubusercontent.com, which allows browser downloads;
  * a "Start Python" note and setup cell are added at the very top, above the title (the
    cell is shown folded, with a "Source" button);
  * in lessons, the "Before you begin" download/import cell (and its heading and note)
    is moved into that setup cell, so students run a single cell before the lesson.
"""

import re
from pathlib import Path

import jupytext
import nbformat

ROOT = Path(__file__).resolve().parent.parent

DOWNLOAD_FUNCTION = '''\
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
'''

# the old helper, as it appears in the notebooks
OLD_DOWNLOAD = re.compile(
    r"from os\.path import basename, exists\s*\n+def download\(url\):.*?return filename\n",
    re.S,
)
GITHUB_RAW = re.compile(r"https://github\.com/([^/]+)/([^/]+)/raw/([^/]+)/")


def convert_cell(cell):
    """Return the cleaned cell, or None to drop it."""
    source = cell.source
    if cell.cell_type == "markdown" and "colab-badge.svg" in source:
        return None

    tags = cell.metadata.get("tags", [])
    cell.metadata = {"tags": tags} if tags else {}

    if cell.cell_type == "code":
        cell.outputs = []
        cell.execution_count = None
        source = OLD_DOWNLOAD.sub(DOWNLOAD_FUNCTION, source)
        source = GITHUB_RAW.sub(r"https://raw.githubusercontent.com/\1/\2/\3/", source)
        cell.source = source
    else:
        # notebooks often start markdown cells with blank lines
        cell.source = source.strip("\n")
    return cell


SETUP_CODE = """\
# Sets up Python to run in your browser. {colab}
import sys
if sys.platform == 'emscripten':
{install}    # input() shows an answer box under the cell and waits for it
    from pyodide.http import open_url
    try:
        exec(open_url('site_input.py').read(), {{'shell': get_ipython()}})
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
                    self.stream.write('\\n... (output cut off: too long to show here)\\n')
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
{ending}
"""

READY = "print('{page} is ready.')"

# Markdown cells that introduce the "Before you begin" cell, removed along with it
PREAMBLE_NOTE = re.compile(
    r"before (you begin|we start)|run the following code|following cell downloads", re.I
)


def take_preamble(nb):
    """Remove a lesson's "Before you begin" cell and its notes; return its code.

    That cell is the lesson's first code cell, and defines download().
    Returns None (and changes nothing) if there is no such cell.
    """
    first = next((i for i, c in enumerate(nb.cells) if c.cell_type == "code"), None)
    if first is None or "def download(" not in nb.cells[first].source:
        return None
    code = nb.cells[first].source.strip("\n")
    start, end = first, first + 1
    while start > 1 and nb.cells[start - 1].cell_type == "markdown" \
            and PREAMBLE_NOTE.search(nb.cells[start - 1].source):
        start -= 1
    # a lone separator line that followed the cell
    if end < len(nb.cells) and nb.cells[end].cell_type == "markdown" \
            and nb.cells[end].source.strip() in ("---", "***"):
        end += 1
    del nb.cells[start:end]
    return code


def start_note(page):
    """The "Start Python" note; page is "lesson" or "lab". On the site,
    editable-cells.js finds it by its bold "Start Python", puts a "Start Python"
    button at its upper right, shades it and the setup cell as one block, and runs
    the setup cell by itself once Python has started."""
    return ("Press **Start Python** to start Python in your browser and run the "
            f"setup code for this {page}. Wait until it says *{page.capitalize()} is ready.*")


def setup_cells(nb, page, preamble=None):
    """A note and a first cell that prepare Python in the browser.

    page: "lesson" or "lab", for the note's wording.
    preamble: the lesson's own download/import code, run at the end of the cell.
    """
    code = "\n".join(c.source for c in nb.cells if c.cell_type == "code")
    code += "\n" + (preamble or "")
    needs_matplotlib = "diagram" in code or "matplotlib" in code
    install = "    %pip install -q matplotlib\n" if needs_matplotlib else ""
    note = nbformat.v4.new_markdown_cell(start_note(page))
    ready = READY.format(page=page.capitalize())
    if preamble:
        colab = "In Colab or Jupyter it only loads the lesson's code."
        ending = f"\n# Downloads and imports the code this lesson uses.\n{preamble}\n\n{ready}"
    else:
        colab = "It does nothing in Colab or Jupyter."
        ending = "    " + ready
    source = SETUP_CODE.format(install=install, colab=colab, ending=ending)
    cell = nbformat.v4.new_code_cell(source.rstrip("\n"))
    cell.metadata = {"tags": ["hide-input"]}
    return [note, cell]


def convert(src: Path, dst: Path, kind: str):
    nb = nbformat.read(src, as_version=4)
    nb.cells = [c for c in (convert_cell(c) for c in nb.cells) if c is not None]
    # lessons: fold the "Before you begin" cell into the setup cell
    preamble = take_preamble(nb) if kind == "lessons" else None
    nb.metadata = {
        "kernelspec": {"name": "python3", "display_name": "Python 3", "language": "python"},
        "jupytext": {"notebook_metadata_filter": "kernelspec,site", "cell_metadata_filter": "tags"},
    }
    # setup cells first, above the page's title and introduction, as a header.
    # The title then can't be the theme's title block (which would show it a
    # second time, above everything), so that block is hidden; MyST still
    # takes the page title for the menu and browser tab from the heading.
    nb.cells[0:0] = setup_cells(nb, "lesson" if kind == "lessons" else "lab", preamble)
    nb.metadata["site"] = {"hide_title_block": True}
    text = jupytext.writes(nb, fmt="md:myst")
    # keep only the kernelspec (and site options) in the front matter
    text = re.sub(r"^jupytext:\n(?:  .*\n)+", "", text, count=1, flags=re.M)
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_text(text)
    print(f"{src.relative_to(ROOT)} -> {dst.relative_to(ROOT)}")


SKIP = {
    "lesson00_introduction",  # now book/index.md, edited by hand
    "Hello_World",  # lab removed from the site
}
# lessons named differently on the site: files and recursion have their own pages there,
# lessons 7 and 8 (the notebooks have them in lessons 6 and 3)
RENAMED = {
    "lesson06_files_dictionaries": "lesson06_collections",
    "lesson07_classes": "lesson09_classes",
    "lesson08_review": "lesson10_review",
}


def main():
    for kind in ["lessons", "labs"]:
        for src in sorted((ROOT / "workbooks" / kind).glob("*.ipynb")):
            if src.stem in SKIP:
                continue
            convert(src, ROOT / "book" / kind / (RENAMED.get(src.stem, src.stem) + ".md"), kind)


if __name__ == "__main__":
    main()
