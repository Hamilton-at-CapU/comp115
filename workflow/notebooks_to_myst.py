"""Convert the student workbooks into MyST Markdown pages for the course website.

Run from the repository root:

    python workflow/notebooks_to_myst.py

Reads   workbooks/lessons/*.ipynb and workbooks/labs/*.ipynb (solutions already removed)
Writes  book/lessons/*.md and book/labs/*.md

The pages are MyST Markdown notebooks: prose is plain Markdown and each code cell is a
```{code-cell} python3``` block that students can run in the browser.

Changes made on the way:
  * the "Open in Colab" badge cell is dropped (the site has its own Run buttons);
  * Colab/Jupyter cell metadata is dropped, except tags;
  * the `download()` helper is replaced with a version that also works in the browser
    (Pyodide cannot open network sockets, so urllib cannot download files there);
  * download URLs point at raw.githubusercontent.com, which allows browser downloads.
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
# Sets up Python to run in your browser. It does nothing in Colab or Jupyter.
import sys
if sys.platform == 'emscripten':
{install}    import builtins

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
    print('Python is ready.')
"""


def setup_cells(nb):
    """A note and a first cell that prepare Python in the browser."""
    code = "\n".join(c.source for c in nb.cells if c.cell_type == "code")
    needs_matplotlib = "diagram" in code or "matplotlib" in code
    install = "    %pip install -q matplotlib\n" if needs_matplotlib else ""
    note = nbformat.v4.new_markdown_cell(
        "**Start here:** press the power button ⏻ at the top of the page, "
        "then run the cell below (▶) to set up Python in your browser."
    )
    cell = nbformat.v4.new_code_cell(SETUP_CODE.format(install=install).rstrip("\n"))
    cell.metadata = {"tags": ["hide-input"]}
    return [note, cell]


def convert(src: Path, dst: Path):
    nb = nbformat.read(src, as_version=4)
    nb.cells = [c for c in (convert_cell(c) for c in nb.cells) if c is not None]
    # put the setup cells right after the title cell
    nb.cells[1:1] = setup_cells(nb)
    nb.metadata = {
        "kernelspec": {"name": "python3", "display_name": "Python 3", "language": "python"},
        "jupytext": {"notebook_metadata_filter": "kernelspec", "cell_metadata_filter": "tags"},
    }
    text = jupytext.writes(nb, fmt="md:myst")
    # keep only the kernelspec in the front matter
    text = re.sub(r"^jupytext:\n(?:  .*\n)+", "", text, count=1, flags=re.M)
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_text(text)
    print(f"{src.relative_to(ROOT)} -> {dst.relative_to(ROOT)}")


def main():
    for kind in ["lessons", "labs"]:
        for src in sorted((ROOT / "workbooks" / kind).glob("*.ipynb")):
            convert(src, ROOT / "book" / kind / (src.stem + ".md"))


if __name__ == "__main__":
    main()
