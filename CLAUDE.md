# CLAUDE.md

COMP 115 (intro Python, Capilano University) course website. Content comes from *Think Python* 3e. Most work here is small edits and fixes to lesson/lab pages and the site scripts.

## Layout

- `book/` is the site (MyST Markdown, Jupyter Book 2). `book/myst.yml` holds the title and table of contents; `book/lessons/*.md` and `book/labs/*.md` are the pages. The home page (`/`, "Welcome to COMP 115") is `book/index.md`.
- `book/editable-cells.js`, `book/student-accounts.js`, `book/keystroke-recorder.js`, `book/lab-submit.js`, `book/input-box.js`, `book/input-service-worker.js` and `book/site_input.py` are our own scripts. `book/keystroke-replay.html` is the instructor's replay page; `book/submission.html` shows one submitted lab. `book/vendor/appwrite.js` is the vendored Appwrite SDK.
- `workflow/add_site_scripts.py` runs after the build and injects the scripts into every HTML page (the MyST theme has no setting for extra JS).
- `workflow/notebooks_to_myst.py` regenerates `book/*/*.md` from `workbooks/` (student notebooks). It adds a "Start Python" note and a hidden setup cell to every page (it shows a "Source" button) and, on lessons, folds the "Before you begin" download/import cell into it. The note and setup cell go at the very top of every page, above the title (so the theme's title block is hidden with `site: hide_title_block: true`). Some lesson pages have been edited directly in `book/` (e.g. `lesson01_basics.md`, and the labs, whose author/sources lists, "Exercise" heading and Google Drive "How to Save and Submit" steps were removed), so re-running the converter would undo those edits: diff before committing. The credits/licence block at the end of each lesson notebook was removed from the lesson pages (the book and its licences are credited only in the home page's "A Very Important Acknowledgement" section), so drop it again if you regenerate. It skips `lesson00_introduction.ipynb`, whose page is now `book/index.md`, edited by hand (it keeps the theme's title block, so "Welcome to COMP 115" and the license and GitHub badges show). Recursion was moved out of lesson 3 by hand into `lesson08_recursion.md`, and files out of lesson 6 (now `lesson06_collections.md`) into `lesson07_file_io.md`; neither has a notebook. The notebooks still have them in lessons 3 and 6, and still number classes and review 7 and 8 (the converter's `RENAMED` maps them to 9 and 10). `solutions/` are the answer notebooks; never publish them.
- `workflow/appwrite_setup.mjs` sets up the Appwrite backend (see below).
- `workflow/appwrite_clear_work.mjs` deletes all saved work and recordings from Appwrite (counts only, unless run with `--yes`; submitted labs only with `--submissions`).
- `README.md`, `STUDENT_ACCOUNTS.md`, `docs/keystroke-recording.md` and `docs/lab-submission.md` are the human docs. Keep them in step when behaviour changes.

## Build and preview

```
pip install "jupyter-book>=2.2,<3"
cd book
jupyter-book start          # or: myst start  -> http://localhost:3000
```

`start` does **not** run `add_site_scripts.py`, so the live preview has no editable cells, sign-in or recording. To test those, build the real thing:

```
cd book && jupyter-book build --html && cd ..
python workflow/add_site_scripts.py
python -m http.server -d book/_build/html 8000
```

`book/_build/` is ignored; don't commit it.

## Deploy

- `.github/workflows/deploy-book.yml` builds and publishes to GitHub Pages on every push to `main` that touches `book/`.
- The site is at **https://comp115.ca** (Pages custom domain), served from the domain root, so **no `BASE_URL`**. The repo is still named `comp115`; `hamilton-at-capu.github.io/comp115/` redirects to comp115.ca. Don't add a `/comp115` base path back.

## Code windows

- Python runs in the browser via JupyterLite/Pyodide (`jupyter: lite: true` in `myst.yml`). No server.
- A runnable cell is a ```` ```{code-cell} ```` block. `editable-cells.js` makes cells editable (the theme shows them read-only).
- Syntax highlighting is done in `editable-cells.js` with the CSS Custom Highlight API (`CSS.highlights`): it colours text ranges without changing the cell's DOM, so saved work, paste blocking and recording are unaffected. It re-colours a cell whenever its text changes. The theme's own hljs colours are turned off in editable cells; browsers without the API keep them.
- **One-step start:** pressing the theme's power button (`aria-label="start compute environment"`) makes `editable-cells.js` run the page's setup cell (found by its first line, `# Sets up Python to run in your browser`) as soon as its Run button is enabled. Keep that first line if you change the setup code.
- **Restart:** the theme's "Reset notebook and restart kernel" button leaves every cell dead until the page is reloaded (a theme bug). `editable-cells.js` intercepts it: it saves, reloads the page and presses the power button again (a `comp115:restart` note in `sessionStorage` carries this across the reload).
- **Start banner:** `editable-cells.js` also shades the "Start Python" note (found by its bold `Start Python` above the setup cell) and the setup cell as one header block, puts a "Start Python" button in its upper right that presses the theme's power button, and hides the theme's own power button with CSS. The same CSS hides the title block's "Launch in external computing interface" button (the theme always shows it when JupyterLite is on); the "Edit This Page" pencil is turned off with `edit_url: null` in `myst.yml` (and hidden by that CSS too).
- **`input()`:** Python runs in a web worker, so `input()` can't simply wait for the page. `site_input.py` (run by every page's setup cell) sends the prompt to `input-box.js`, which shows an answer box under the cell, and then stops on a synchronous request for `comp115-input?key=...`. That file doesn't exist: `input-service-worker.js` answers the request once the student presses Enter (or Stop, which raises `KeyboardInterrupt`). The prompt and answer are printed, so they are in submitted labs. The browser's Python resets `builtins.input` before every cell, so it is set in a `pre_run_cell` hook.
- A site address can have only one service worker, and JupyterLite already has one, so `add_site_scripts.py` puts ours at the top of the built `service-worker.js`. **After upgrading Jupyter Book, check that `input()` still works**: it depends on that file, and on the theme creating its Python worker with `window.Worker`.
- **Paste and drag-and-drop are blocked in every code cell** (`BLOCK_PASTE = true` in `editable-cells.js`). Keep it that way unless asked.

- The script tags end in `?v=<hash of the file>` (added by `add_site_scripts.py`). GitHub Pages lets browsers keep files for 10 minutes, so without it a page can run a new script next to an old one after a deploy (a real bug: `input()` stopped at once).

## Stack diagrams

- Every stack diagram (lessons 2, 5, 8 and 9), and lesson 9's object diagram, is text in the page, not Python: a nested bulleted list (function, then `name → value` lines) inside `:::{div}` with `:class: stack-diagram`. `book/site.css` (set by `style` in `myst.yml`, so `start` shows it too) draws the boxes; its comment has an example. Put backticks around quoted strings and `__main__`, or MyST makes curly quotes and bold text of them. An object that several variables share goes in a second list starting with `+`, and the variables name it in `*asterisks*`. Lessons 4, 5 and 6 still draw their state diagrams with `modules/diagram.py`.
- These were converted by hand in `book/`, so re-running the converter would undo them.

## Student accounts and saved work (Appwrite)

- Appwrite Cloud, **Toronto region** (`https://tor.cloud.appwrite.io/v1`), Free plan, which allows **one database**. Everything goes in the `comp115` database: tables `progress` (saved code), `keystrokes` (lab recordings) and `submissions` (submitted labs). Add tables there; don't create a second database.
- `instructors` team: members can read every student's keystrokes and submissions.
- Web platforms registered in Appwrite: `comp115.ca` and `hamilton-at-capu.github.io` (plus `localhost` if added for local testing). A new hostname needs a new platform or Appwrite rejects requests (CORS).
- The project ID and endpoint in `student-accounts.js` are public. **API keys are secret: never commit one, never put one in site code.** The setup script reads it from the environment:
  ```
  APPWRITE_PROJECT=<id> APPWRITE_API_KEY=<key> [INSTRUCTOR_EMAIL=<email>] node workflow/appwrite_setup.mjs
  ```
  It is safe to re-run (existing things print `exists`). Extend it rather than telling the user to click things in the console.

### Keep saved-work IDs stable

Saved work and recordings are keyed by **page ID** = `location.pathname` (e.g. `/hello-world`, or `/` for the home page; normalised in `currentPage()` in `student-accounts.js`). Within a page, saved code is matched to a cell by position and a hash of its original code.

So, unless the user accepts students losing saved work:
- don't change `currentPage()`;
- don't rename lesson/lab files or change their slugs (the URL comes from the file name). If you must, add the change to `RENAMED` in `student-accounts.js` (saved work follows) and `REDIRECTS` in `add_site_scripts.py` (old links work). Don't reuse an old address, and don't rename labs: their recordings don't follow;
- be aware that reordering cells or editing a cell's starter code stops that cell's saved edits from being restored (they stay in Appwrite, just aren't shown).
- removing or inserting a code cell shifts the position of every later cell, so runs of blank exercise cells can get each other's answers. Saved work stores a version `v`: add 1 to `VERSION` and add the change to `CELL_MOVES` in `student-accounts.js`, and `upgrade()` moves older work to its cells' new positions when it is loaded. Cells moved to another page use `to`/`toAt` there.

## Keystroke recording

- **Lab pages only**, and only for signed-in students. A red "● Typing recorded" label shows on those pages.
- MyST drops the folder from URLs: `book/labs/Hello_World.md` is served at `/hello-world`, not `/labs/Hello_World`. So `add_site_scripts.py` writes the file names from `book/labs/` into `LAB_FILES` in the built `keystroke-recorder.js`, and `isLab()` compares the last URL segment against them ignoring case and punctuation. A new lab file is picked up automatically. (Matching on `/labs/` in the URL was a real bug: nothing was ever recorded.)
- `keystroke-replay.html` (at `https://comp115.ca/keystroke-replay.html`, not linked from the site) lets instructors replay recordings. It gets none of the injected scripts and reads the project ID from `student-accounts.js`.

## Lab submission

- `lab-submit.js` puts a "Create submission link" box at the end of lab pages, above the previous/next links, with the start banner's classes (`c115-start`, `c115-power`) from `editable-cells.js` (same page test as the recorder: `COMP115Recorder.recordsThisPage()`). It saves the code cells and their output as a **new row** in `submissions` and gives the student a `submission.html?id=<row ID>` link for Moodle. Links already handed in must keep working: don't rename `submission.html`, change its `id` parameter, or break reading `v: 1` data.
- Rows are readable by the student and the `instructors` team, and the site gives nobody update or delete permission. `submission.html` warns if a row was changed later or has other permissions.
- It waits for `COMP115Accounts.ready()` so it never submits starter code before saved work has been put back.
- Submissions hold student-supplied text and pictures: show them only with `textContent` or `<img>`, never as HTML.

## Testing

- Test against the **real URL shapes** the deployed site produces (`/hello-world`, `/hello-world.html`, trailing slashes), not paths you assume from the folder layout. Build with `add_site_scripts.py` and look at the actual output, or check the live site.
- There is no test suite. For script changes, a Playwright run against the locally served build is the best check (Chromium is usually available).
- Test `input()` in more than one browser engine. Chromium alone hides problems (Safari's engine enables the Run buttons before Python is connected).
- Appwrite calls only work from a registered hostname, so sign-in and saving can't be fully tested from an arbitrary local port.
