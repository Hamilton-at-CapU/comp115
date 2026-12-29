// Delete ALL students' saved work and lab keystroke recordings from Appwrite,
// e.g. after testing or between terms. Accounts, the instructors team and the
// tables themselves are kept. This cannot be undone.
// Submitted labs are kept too, unless you add --submissions.
//
// Run from the repository root (Node 18 or later). Without --yes it only
// counts what it would delete:
//
//   APPWRITE_PROJECT=<project ID> APPWRITE_API_KEY=<API key> \
//   node workflow/appwrite_clear_work.mjs [--submissions] [--yes]
//
// The API key needs the scopes rows.read and rows.write. It is a secret: keep
// it out of the repository, and delete it in the Appwrite console afterwards.
// Set APPWRITE_ENDPOINT too if the project is not in the Toronto region.

const endpoint = (process.env.APPWRITE_ENDPOINT || 'https://tor.cloud.appwrite.io/v1').replace(/\/$/, '');
const project = process.env.APPWRITE_PROJECT;
const key = process.env.APPWRITE_API_KEY;
const DATABASE = 'comp115';
const TABLES = ['progress', 'keystrokes'];
if (process.argv.includes('--submissions')) TABLES.push('submissions');
const really = process.argv.includes('--yes');

if (!project || !key) {
  console.error('Set APPWRITE_PROJECT and APPWRITE_API_KEY. See the comment at the top of this file.');
  process.exit(1);
}

async function call(method, path) {
  const res = await fetch(endpoint + path, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-Appwrite-Project': project, 'X-Appwrite-Key': key },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${data.message || ''}`);
  return data;
}

for (const table of TABLES) {
  const rows = `/tablesdb/${DATABASE}/tables/${table}/rows`;
  let page = await call('GET', rows);
  if (!really) {
    console.log(`${table}: ${page.total} rows would be deleted`);
    continue;
  }
  let count = 0;
  while (page.rows.length) {
    for (const row of page.rows) {
      await call('DELETE', `${rows}/${encodeURIComponent(row.$id)}`);
      count++;
    }
    page = await call('GET', rows);
  }
  console.log(`${table}: deleted ${count} rows`);
}
if (!really) console.log('\nNothing was deleted. Add --yes to delete them.');
