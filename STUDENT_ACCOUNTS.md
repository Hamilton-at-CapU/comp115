# Student accounts and saved work

Students can sign in on the course website, and the code they edit in each cell is saved as they type. When they come back to a page, on any computer, their code is put back.

* Accounts and saved code are stored in [Appwrite Cloud](https://appwrite.io).
* `book/student-accounts.js` adds the **Sign in to save your work** button (bottom right of every page) and does the saving.
* The site stays a static site on GitHub Pages: the browser talks to Appwrite directly.

## How it behaves

* **Signed out:** edits are saved in that browser only (so a page reload doesn't lose work).
* **Signed in:** edits are also saved to Appwrite about two seconds after the student stops typing, and the button shows **✓ Work saved**. If saving fails (e.g. Wi-Fi drops), it shows **Not saved yet, retrying** and keeps trying.
* **Signing in** keeps anything the student did while signed out.
* **Signing out** removes the student's code from that browser and puts the lesson's code back, so the next person on a lab computer starts fresh.
* **Reset this page's code** (in the account panel) puts every cell back to the lesson's code.
* **Forgot password?** emails a reset link that brings the student back to the same page to choose a new password.
* Saved code is matched to a cell by its position and its original code. If you change a cell's code in a lesson, students' saved edits for that cell are no longer put back (they aren't lost from Appwrite, just not shown). Removing or adding a cell moves the later cells, so edits saved in them may not be put back, or may land in the wrong blank cell, unless the change is listed in `CELL_MOVES` in `book/student-accounts.js`, which moves older saved work along with its cells, even to another page. A renamed page must be listed in `RENAMED` in the same file, or its saved work isn't found.

## One-time setup

1. **Create an Appwrite Cloud account and project** at [cloud.appwrite.io](https://cloud.appwrite.io). When it asks for a region, choose **Toronto** (see *Privacy* below). Note the **Project ID** on the project's Overview page.
2. **Add the website as a platform**, so Appwrite accepts requests from it: Overview → **Add platform** → **Web**, hostname `comp115.ca`. Add `localhost` too if you preview the site on your computer.
3. **Create an API key** for the setup script: Overview → **API keys** → **Create API key**, with the scopes `databases.read`, `databases.write`, `tables.read`, `tables.write`, `columns.read`, `columns.write`. Give it an expiry of a day; it is only needed once.
4. **Run the setup script** on your computer, from the repository root (Node 18 or later):

   ```
   APPWRITE_PROJECT=<project ID> APPWRITE_API_KEY=<API key> node workflow/appwrite_setup.mjs
   ```

   It creates the database `comp115` with a table `progress` (columns `page` and `cells`), where signed-in students can add rows and each row can only be read or changed by the student who made it. It then writes the project ID into `book/student-accounts.js`. If your project is not in Toronto, also set `APPWRITE_ENDPOINT` (e.g. `https://nyc.cloud.appwrite.io/v1`).
5. **Delete the API key** in the Appwrite console.
6. **Commit and push** `book/student-accounts.js`. The sign-in button appears once the site redeploys.

The project ID and endpoint are public values (every visitor's browser sees them); only the API key is secret, and the site never uses it.

Optional, in the Appwrite console under **Auth → Security**: set a password policy, limit sessions per user, or turn on personal data checks. Under **Auth → Templates** you can edit the password-reset email.

## Things to know before the first class

* **Sign-up rate limit.** Appwrite allows 10 new accounts per hour from one IP address. A whole class signing up on campus Wi-Fi shares one address, so ask students to create their account at home (or on phone data) before class. Signing in is not limited this way.
* **Free plan limits** (users, database size, bandwidth) are on [appwrite.io/pricing](https://appwrite.io/pricing); a course section is far below them. Check there too whether the Free plan pauses projects that are inactive for a while, which would matter over a term break.

## Privacy (BC FIPPA)

Students' names, emails and code are personal information held by a third party. Before using this with students, check with CapU (privacy office or IT) whether it needs a privacy impact assessment.

* Choosing the **Toronto** region keeps the stored data in Canada ([Appwrite regions](https://appwrite.io/docs/products/network/regions)), but Appwrite is a US company, so CapU may still want to review it.
* Accounts are optional: students who don't sign in can use the whole site, with their work saved in their own browser only.
* To delete a student's data, delete their user under **Auth → Users** and their rows in **Databases → comp115 → progress** (the row ID starts with their user ID).
* To delete **all** saved work and lab recordings (after testing, or between terms), run `workflow/appwrite_clear_work.mjs` with an API key that has the scopes `rows.read` and `rows.write`. It only counts the rows unless you add `--yes`. Submitted labs are kept unless you also add `--submissions`. Students' accounts are kept.
