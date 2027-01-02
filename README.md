# COMP 115

Notes and labs for the COMP 115 course at Capilano University.  Most of this material is based on [*Think Python*, 3rd edition](https://greenteapress.com/wp/think-python-3rd-edition), by Allen B. Downey, which he has generously released under the [MIT](https://mit-license.org/) and [Creative Commons](https://creativecommons.org/licenses/by-nc-sa/4.0/) licences.  Modifications by Andrew Hamilton are also released under the [MIT](https://mit-license.org/) and [Creative Commons](https://creativecommons.org/licenses/by-nc-sa/4.0/) licences.



## Course website

The course website is written in Markdown in the `book/` folder and built with [Jupyter Book 2](https://jupyterbook.org) (MyST Markdown). Each lesson and lab is a page whose code cells students can run in the browser: Python runs on the student's computer through [JupyterLite](https://jupyterlite.readthedocs.io) and [Pyodide](https://pyodide.org), so the site is a static site on GitHub Pages with no server.

* `book/myst.yml` sets the site title and the table of contents.
* `book/index.md` is the home page.
* `book/lessons/*.md` and `book/labs/*.md` are the pages. Prose is ordinary Markdown; a cell students can run is written as

  ````
  ```{code-cell}
  print('Hello')
  ```
  ````

To regenerate the pages from the student workbooks (the solutions are not used):

```
pip install jupytext nbformat
python workflow/notebooks_to_myst.py
```

To preview the site locally:

```
pip install "jupyter-book>=2.2,<3"
cd book
jupyter-book start      # live preview at http://localhost:3000
```

`book/editable-cells.js` makes the code cells editable (the theme shows them read-only), colours their Python as students type, and blocks pasting and drag-and-drop into them (set `BLOCK_PASTE = false` at the top of that file to allow pasting), and `book/student-accounts.js` lets students sign in and saves their edited code (see [STUDENT_ACCOUNTS.md](STUDENT_ACCOUNTS.md) for the Appwrite setup); `book/lab-submit.js` lets them submit a lab and get a link for Moodle (see [docs/lab-submission.md](docs/lab-submission.md)). `book/input-box.js`, `book/input-service-worker.js` and `book/site_input.py` make Python's `input()` work, with an answer box that appears under the cell. `workflow/add_site_scripts.py` adds these to every page after the build. `book/site.css` holds the site's own styles, including the stack diagrams in Lesson 2, which are written as bulleted lists in the lesson file (the comment in `site.css` shows how).

The GitHub Actions workflow `.github/workflows/deploy-book.yml` builds the site and publishes it to GitHub Pages on every push to `main` that changes `book/`. It needs **Settings → Pages → Source: GitHub Actions**, and **Custom domain: comp115.ca** (the site is built for the root of that domain; `hamilton-at-capu.github.io/comp115/` redirects there).
