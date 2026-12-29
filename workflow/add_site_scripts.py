"""Add the site's own scripts to every page of the built site.

The scripts are book/editable-cells.js (editable code cells),
book/student-accounts.js (sign-in and saved work, which loads the Appwrite
SDK from book/vendor/ when it needs it), book/keystroke-recorder.js
(records typing on the lab pages) and book/lab-submit.js (the "Create submission link"
button). It also copies book/keystroke-replay.html (the instructor's page) and
book/submission.html (shows one submitted lab), which get none of the scripts.

Run after `jupyter-book build --html`, from the repository root:

    python workflow/add_site_scripts.py

Set BASE_URL (e.g. BASE_URL=/comp115) only if the site is served from a
subfolder rather than the root of its domain.

The MyST book theme has no setting for extra JavaScript, so this copies the
scripts into book/_build/html and adds <script> tags to each HTML file.
"""

import json
import os
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HTML = ROOT / "book" / "_build" / "html"
SCRIPTS = ["editable-cells.js", "student-accounts.js", "keystroke-recorder.js", "lab-submit.js"]  # in this order
PAGES = ["keystroke-replay.html", "submission.html"]  # copied as they are, after the others
FOLDERS = ["vendor"]


def main():
    base = os.environ.get("BASE_URL", "").rstrip("/")
    for script in SCRIPTS:
        shutil.copy(ROOT / "book" / script, HTML / script)
    # Tell the keystroke recorder which pages are labs: the site's addresses
    # leave out the labs/ folder, so it matches on the lab files' names.
    labs = sorted(p.stem for p in (ROOT / "book" / "labs").glob("*.md"))
    recorder = HTML / "keystroke-recorder.js"
    code = recorder.read_text()
    marker = "var LAB_FILES = [];"
    if marker not in code:
        raise SystemExit(f"keystroke-recorder.js has no '{marker}' line")
    recorder.write_text(code.replace(marker, f"var LAB_FILES = {json.dumps(labs)};", 1))
    for folder in FOLDERS:
        shutil.copytree(ROOT / "book" / folder, HTML / folder, dirs_exist_ok=True)
    tags = "".join(f'<script src="{base}/{s}" defer></script>' for s in SCRIPTS)
    count = 0
    for page in HTML.rglob("*.html"):
        text = page.read_text()
        if SCRIPTS[0] in text or "</head>" not in text:
            continue
        page.write_text(text.replace("</head>", tags + "</head>", 1))
        count += 1
    for extra in PAGES:
        shutil.copy(ROOT / "book" / extra, HTML / extra)
    print(f"added {', '.join(SCRIPTS)} to {count} pages; lab pages: {', '.join(labs)}")


if __name__ == "__main__":
    main()
