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


def setup_cell(nb):
    """A first cell that prepares Python in the browser; it does nothing in Colab."""
    code = "\n".join(c.source for c in nb.cells if c.cell_type == "code")
    lines = [
        "# Run this cell first. It sets up Python in your browser.",
        "import sys",
        "if sys.platform == 'emscripten':",
    ]
    if "diagram" in code or "matplotlib" in code:
        lines.append("    %pip install -q matplotlib")
    lines.append("    import builtins")
    lines += [
        "    def input(prompt=''):",
        "        print(prompt, end='')",
        "        raise RuntimeError(\"input() can't wait for typing on the course website. \"",
        "                           \"Open this page in Colab to try it, or use a value instead, \"",
        "                           \"for example: name = 'Arthur'\")",
        "    builtins.input = input",
        "    print('Python is ready.')",
    ]
    cell = nbformat.v4.new_code_cell("\n".join(lines))
    return cell


def convert(src: Path, dst: Path):
    nb = nbformat.read(src, as_version=4)
    nb.cells = [c for c in (convert_cell(c) for c in nb.cells) if c is not None]
    # put the setup cell right after the title cell
    nb.cells.insert(1, setup_cell(nb))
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
