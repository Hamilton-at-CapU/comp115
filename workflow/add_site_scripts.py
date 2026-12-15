"""Add book/editable-cells.js to every page of the built site.

Run after `jupyter-book build --html`, from the repository root:

    BASE_URL=/comp115 python workflow/add_site_scripts.py

The MyST book theme has no setting for extra JavaScript, so this copies the
script into book/_build/html and adds a <script> tag to each HTML file.
"""

import os
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HTML = ROOT / "book" / "_build" / "html"
SCRIPT = "editable-cells.js"


def main():
    base = os.environ.get("BASE_URL", "").rstrip("/")
    shutil.copy(ROOT / "book" / SCRIPT, HTML / SCRIPT)
    tag = f'<script src="{base}/{SCRIPT}" defer></script>'
    count = 0
    for page in HTML.rglob("*.html"):
        text = page.read_text()
        if SCRIPT in text or "</head>" not in text:
            continue
        page.write_text(text.replace("</head>", tag + "</head>", 1))
        count += 1
    print(f"added {SCRIPT} to {count} pages")


if __name__ == "__main__":
    main()
