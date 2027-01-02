# Keystroke recording on the lab pages

On the **lab pages only**, the course website records how signed-in students type their code, so you can replay it later. Lesson pages are not recorded, and nothing is recorded for students who are not signed in. Paste blocking is unchanged: it still applies to every code cell on the site.

* `book/keystroke-recorder.js` does the recording. The lab pages are the files in `book/labs/`: when the site is built, `workflow/add_site_scripts.py` gives the recorder their names, so a new lab file is recorded with no other change. (The site's addresses leave out the `labs/` folder, so `labs/Trip_Planner.md` is served as `/trip-planner`.)
* `keystroke-replay.html` (at `https://comp115.ca/keystroke-replay.html`) is your replay page. It is not linked from the site.
* Recordings are stored in Appwrite, in the table `keystrokes` of the `comp115` database.

## What is recorded

For each visit to a lab page, with the time of each:

* every change to a code cell (the characters added or removed, and where),
* the cell's whole text the first time it is touched, or after it was reset,
* each time a cell is run (Run button, Shift+Enter, Run all),
* each blocked paste or drop, with how many characters it would have added,
* each time the student leaves the tab and comes back.

It is saved every five seconds, and when the student leaves the page or signs out. Students can read and change their own rows (the site needs that to keep saving), but cannot delete them, and cannot read anyone else's.

## What students see

Signed-in students see a red **● Typing recorded** label at the bottom left of every lab page. Hovering over it, and the account panel, say: *"On lab pages, your typing in the code cells is recorded with the time of each change, so your instructor can replay how you wrote your code."*

Tell students about it in the course outline or the first class too. Before using it, check with CapU's privacy office whether it needs a privacy impact assessment or a notice under BC FIPPA. It records more than the saved work does (timing and habits), and it is stored with Appwrite, a US company (in its Toronto region).

## The replay page

Sign in with your course-site account (it must be in the **instructors** team; see setup). Pick a lab, then a student. You get:

* **Stats:** working time (gaps of more than a minute are left out), number of visits, changes, characters typed and deleted, runs, times the tab was left, blocked paste attempts, and insertions of 30 or more characters at once. Since pasting is blocked, a large insertion means the code got in some other way (autocomplete, a browser extension, the developer tools). Click one to jump to it.
* **Replay:** Play, step back and forward, or drag the slider. The last change is highlighted (yellow for a large insertion). Speed goes from 1× to 100×, and **Skip pauses** shortens any pause to 1.5 seconds.
* **Visits:** each time the student opened the page, with a link to jump to it.

## One-time setup

You ran `workflow/appwrite_setup.mjs` before; run the new version once more. It leaves what exists as it is, and adds the `keystrokes` table, an `instructors` team, and puts your account in it.

1. **Make yourself a course-site account**, if you don't have one: on any page of the site, click **Sign in to save your work → Create an account**.
2. **Create an API key** in the Appwrite console: Overview → **API keys** → **Create API key**, expiring in a day, with the scopes `databases.read`, `databases.write`, `tables.read`, `tables.write`, `columns.read`, `columns.write`, `indexes.read`, `indexes.write`, `teams.read`, `teams.write` and `users.read`.
3. **Run the setup script** in a Codespace (or on your computer) from the repository root, with the branch merged first:

   ```
   APPWRITE_PROJECT=<project ID> APPWRITE_API_KEY=<API key> INSTRUCTOR_EMAIL=<your site account's email> node workflow/appwrite_setup.mjs
   ```

   It should print `created` for the `instructors` team, the `keystrokes` table, its seven columns and its index, and your email in the team. Lines for things that were there before say `exists`.
4. **Delete the API key** in the Appwrite console.

To give a TA access, run it again with their email as `INSTRUCTOR_EMAIL`, or add them under **Auth → Teams → instructors** in the Appwrite console.

## Deleting recordings

Delete rows in **Databases → comp115 → keystrokes**. Each row has the student's name, email and user ID, so you can filter by them. Deleting a student under **Auth → Users** does not delete their rows.
