"""Add the site's own scripts to every page of the built site.

The scripts are book/editable-cells.js (editable code cells),
book/input-box.js (the answer box for Python's input()),
book/student-accounts.js (sign-in and saved work, which loads the Appwrite
SDK from book/vendor/ when it needs it), book/keystroke-recorder.js
(records typing on the lab pages) and book/lab-submit.js (the "Create submission link"
button). It also copies book/keystroke-replay.html (the instructor's page) and
book/submission.html (shows one submitted lab), which get none of the scripts.
For input(), it also copies book/site_input.py and adds
book/input-service-worker.js to the theme's service-worker.js. Pages whose
address changed get a small page at the old address that sends visitors on.

Run after `jupyter-book build --html`, from the repository root:

    python workflow/add_site_scripts.py

Set BASE_URL (e.g. BASE_URL=/comp115) only if the site is served from a
subfolder rather than the root of its domain.

The MyST book theme has no setting for extra JavaScript, so this copies the
scripts into book/_build/html and adds <script> tags to each HTML file.
"""

import hashlib
import json
import os
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HTML = ROOT / "book" / "_build" / "html"
SCRIPTS = ["editable-cells.js", "input-box.js", "student-accounts.js", "keystroke-recorder.js", "lab-submit.js"]  # in this order
PAGES = ["keystroke-replay.html", "submission.html"]  # copied as they are, after the others
FOLDERS = ["vendor"]
PYTHON = "site_input.py"  # input() for the browser's Python, run by every page's setup cell
INPUT_WORKER = "input-service-worker.js"  # added to the top of the theme's service-worker.js

# Old address -> new address of renamed pages, so old links keep working. List
# them in RENAMED in student-accounts.js too, so saved work follows.
REDIRECTS = {
    "lesson06-files-dictionaries": "lesson06-collections",
    "lesson07-recursion": "lesson08-recursion",
    "lesson07-classes": "lesson09-classes",
    "lesson08-classes": "lesson09-classes",
    "lesson08-review": "lesson10-review",
    "lesson09-review": "lesson10-review",
}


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
    shutil.copy(ROOT / "book" / PYTHON, HTML / PYTHON)
    worker = HTML / "service-worker.js"
    if not worker.exists():
        raise SystemExit("the build has no service-worker.js, which input() needs (see input-service-worker.js)")
    ours, theirs = (ROOT / "book" / INPUT_WORKER).read_text(), worker.read_text()
    if "comp115Answer" not in theirs:
        worker.write_text(ours + "\n" + theirs)
    # ?v= changes with a script's content, so that browsers, which keep files for
    # a while, never mix a new page or script with an old one.
    version = lambda s: hashlib.sha256((HTML / s).read_bytes()).hexdigest()[:10]
    tags = "".join(f'<script src="{base}/{s}?v={version(s)}" defer></script>' for s in SCRIPTS)
    count = 0
    for page in HTML.rglob("*.html"):
        text = page.read_text()
        if SCRIPTS[0] in text or "</head>" not in text:
            continue
        page.write_text(text.replace("</head>", tags + "</head>", 1))
        count += 1
    for extra in PAGES:
        shutil.copy(ROOT / "book" / extra, HTML / extra)
    for old, new in REDIRECTS.items():
        if not (HTML / new / "index.html").exists():
            raise SystemExit(f"the build has no page {new}, which /{old} redirects to")
        (HTML / old).mkdir(exist_ok=True)
        (HTML / old / "index.html").write_text(
            f'<!DOCTYPE html>\n<meta charset="utf-8">\n<title>This page has moved</title>\n'
            f'<link rel="canonical" href="{base}/{new}">\n'
            f'<script>location.replace("{base}/{new}" + location.search + location.hash);</script>\n'
            f'<meta http-equiv="refresh" content="1; url={base}/{new}">\n'
            f'<p>This page has moved to <a href="{base}/{new}">{base}/{new}</a>.</p>\n')
    print(f"added {', '.join(SCRIPTS)} to {count} pages; lab pages: {', '.join(labs)}")


if __name__ == "__main__":
    main()
