# Submitting labs

Students do a lab on the course website, click **Create submission link**, and get a link to paste into the Moodle assignment. The link opens a copy of their lab as it was when they submitted it.

* `book/lab-submit.js` adds a box with the button and short instructions to the bottom of the lab pages (the files in `book/labs/`; a new lab gets it with no other change).
* `book/submission.html` is the page the link opens.
* Submissions are stored in Appwrite, in the table `submissions` of the `comp115` database.

## What students do

1. Sign in on the lab page. Submitting needs an account.
2. Run their code, so its output is submitted with it, and click **Create submission link** (in the box at the bottom of the lab).
3. Fill in the author(s) and sources of assistance, and click **Create link**.
4. Click **Copy link** and paste it into the Moodle assignment. The lab is not handed in until they do.

Each submission is a separate copy with its own link, so students can make another: the new copy gets a new link, and the earlier links keep showing what they showed before. The Create submission link window lists a student's earlier submissions.

## What you see

Open the link from Moodle and sign in with your course-site account, which must be in the **instructors** team (the same account as for the typing replay page). The browser remembers you. The page shows:

* who submitted it and when, the authors and the sources of assistance,
* every code cell, marked as edited by the student or unchanged starter code,
* the output that was showing under each cell, including turtle drawings,
* a button that downloads the code as one `.py` file.

Only the student who submitted a lab and the instructors team can open it. Group members and classmates can't.

## Things to know

* **The output is what the student's page showed.** It could come from an earlier version of the code. Run the code if it matters.
* **The name is the one on the student's site account,** which they chose themselves. Moodle tells you who handed in the link; check that the two match.
* **Changes after submitting.** The site gives nobody permission to change a submission. A student who knows the browser's developer tools could make one that they can change; the page shows a warning if a submission was changed or wasn't made with the site's button.
* **Late work.** The time on the page is set by Appwrite, not by the student's computer.

## Moodle

Use an **Assignment** with **Online text** turned on as the submission type, and students paste the link there.

## One-time setup

Run the new version of `workflow/appwrite_setup.mjs` once. It leaves what exists as it is, and adds the `submissions` table.

1. **Create an API key** in the Appwrite console: Overview → **API keys** → **Create API key**, expiring in a day, with the scopes `databases.read`, `databases.write`, `tables.read`, `tables.write`, `columns.read`, `columns.write`, `indexes.read`, `indexes.write`, `teams.read` and `teams.write` (the last two are in the **Auth** group).
2. **Run the script** in a Codespace (or on your computer) from the repository root:

   ```
   APPWRITE_PROJECT=<project ID> APPWRITE_API_KEY=<API key> node workflow/appwrite_setup.mjs
   ```

   It should print `created` for the `submissions` table, its five columns and its index.
3. **Delete the API key** in the Appwrite console.

Until this is done, students are told that their link was not created.

## Privacy and deleting

Submissions hold students' names, emails and code, so include them in any privacy review of the student accounts (see [STUDENT_ACCOUNTS.md](../STUDENT_ACCOUNTS.md)). Delete one in **Databases → comp115 → submissions**; its link then stops working. To delete them all, for example once a term's marks are final, run `workflow/appwrite_clear_work.mjs --submissions --yes`, which also deletes all saved work and recordings.
