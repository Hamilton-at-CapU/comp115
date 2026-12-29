// Create the Appwrite database that stores students' saved work, their lab
// keystroke recordings and their submitted labs, and put the project ID into book/student-accounts.js.
//
// Run on your own computer or in a Codespace, from the repository root
// (Node 18 or later):
//
//   APPWRITE_PROJECT=<project ID> APPWRITE_API_KEY=<API key> \
//   INSTRUCTOR_EMAIL=<your sign-in email on the course site> \
//   node workflow/appwrite_setup.mjs
//
// The API key needs the scopes databases.read, databases.write, tables.read,
// tables.write, columns.read, columns.write, indexes.read, indexes.write,
// teams.read, teams.write and users.read. It is a secret: keep it out of
// the repository, and delete it in the Appwrite console when this has run.
// Set APPWRITE_ENDPOINT too if the project is not in the Toronto region.
//
// INSTRUCTOR_EMAIL is the email of an account you made with the site's
// "Sign in" button; that account is put in the "instructors" team, whose
// members can read every student's keystroke recordings (on
// keystroke-replay.html) and submitted labs (on submission.html). Leave it out to skip that step.
//
// Running it again is safe: anything that already exists is left as it is.

import { readFileSync, writeFileSync } from 'node:fs';

const endpoint = (process.env.APPWRITE_ENDPOINT || 'https://tor.cloud.appwrite.io/v1').replace(/\/$/, '');
const project = process.env.APPWRITE_PROJECT;
const key = process.env.APPWRITE_API_KEY;
const instructorEmail = (process.env.INSTRUCTOR_EMAIL || '').trim().toLowerCase();
const DATABASE = 'comp115';
const TABLE = 'progress';
const KEYSTROKES = 'keystrokes';
const SUBMISSIONS = 'submissions';
const TEAM = 'instructors';

if (!project || !key) {
  console.error('Set APPWRITE_PROJECT and APPWRITE_API_KEY. See the comment at the top of this file.');
  process.exit(1);
}

async function call(method, path, body) {
  const res = await fetch(endpoint + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-Appwrite-Project': project,
      'X-Appwrite-Key': key,
    },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 409) return null; // already there
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${data.message || ''}`);
  return data;
}

// True if a GET of path finds something, false if it is not there.
async function exists(path) {
  const res = await fetch(endpoint + path, {
    headers: { 'X-Appwrite-Project': project, 'X-Appwrite-Key': key },
  });
  if (res.status === 404) return false;
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(`GET ${path}: ${res.status} ${data.message || ''}`);
  }
  return true;
}

// Look first, then create: Appwrite checks plan limits (such as the free
// plan's one database) before it notices that the thing already exists.
async function ensure(label, path, body) {
  const there = await exists(`${path}/${body.databaseId || body.tableId || body.teamId}`);
  await step(label, () => (there ? null : call('POST', path, body)));
}

async function step(label, fn) {
  const made = await fn();
  console.log(`${made ? 'created' : 'exists '}  ${label}`);
}

await ensure(`database "${DATABASE}"`, '/tablesdb', { databaseId: DATABASE, name: 'COMP 115' });

// Signed-in students may add rows; each row can be read and changed only by
// the student who made it (row security).
await ensure(`table "${TABLE}"`, `/tablesdb/${DATABASE}/tables`, {
    tableId: TABLE,
    name: 'Saved work',
    permissions: ['create("users")'],
    rowSecurity: true,
  });

await step('column "page"', () =>
  call('POST', `/tablesdb/${DATABASE}/tables/${TABLE}/columns/varchar`, { key: 'page', size: 255, required: true }));

await step('column "cells"', () =>
  call('POST', `/tablesdb/${DATABASE}/tables/${TABLE}/columns/longtext`, { key: 'cells', required: true }));

// ---- Keystroke recordings of the lab pages (book/keystroke-recorder.js) ----

await ensure(`team "${TEAM}"`, '/teams', { teamId: TEAM, name: 'COMP 115 instructors' });

// Signed-in students may add rows; each row can be read and changed by the
// student who made it (row security), and every row can be read by the
// instructors team (table permission). Students cannot delete their rows.
await ensure(`table "${KEYSTROKES}"`, `/tablesdb/${DATABASE}/tables`, {
    tableId: KEYSTROKES,
    name: 'Lab keystrokes',
    permissions: ['create("users")', `read("team:${TEAM}")`],
    rowSecurity: true,
  });

const ksColumns = [
  ['student', 'varchar', { size: 36 }],
  ['name', 'varchar', { size: 255, required: false }],
  ['email', 'varchar', { size: 255, required: false }],
  ['page', 'varchar', { size: 255 }],
  ['session', 'varchar', { size: 36 }],
  ['part', 'integer', { min: 0, max: 100000 }],
  ['data', 'longtext', {}],
];
for (const [name, type, extra] of ksColumns) {
  await step(`column "${KEYSTROKES}.${name}"`, () =>
    call('POST', `/tablesdb/${DATABASE}/tables/${KEYSTROKES}/columns/${type}`,
      { key: name, required: true, ...extra }));
}

// Columns are made in the background; an index needs them to be ready.
async function waitForColumns(table, names) {
  for (let tries = 0; tries < 60; tries++) {
    const states = await Promise.all(names.map((n) =>
      call('GET', `/tablesdb/${DATABASE}/tables/${table}/columns/${n}`).then((c) => c && c.status)));
    if (states.every((st) => st === 'available')) return;
    if (states.some((st) => st === 'failed')) throw new Error(`a column of ${table} failed: ${states.join(', ')}`);
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`the columns of ${table} are still being made; run this again in a minute`);
}
await waitForColumns(KEYSTROKES, ['page', 'student']);
await step(`index "${KEYSTROKES}.page_student"`, () =>
  call('POST', `/tablesdb/${DATABASE}/tables/${KEYSTROKES}/indexes`,
    { key: 'page_student', type: 'key', columns: ['page', 'student'] }));

// ---- Submitted labs (book/lab-submit.js, shown by book/submission.html) ----

// Signed-in students may add rows. The site makes each row readable by the
// student who made it (row security) and gives nobody permission to change
// it; the instructors team can read every row (table permission).
await ensure(`table "${SUBMISSIONS}"`, `/tablesdb/${DATABASE}/tables`, {
    tableId: SUBMISSIONS,
    name: 'Submitted labs',
    permissions: ['create("users")', `read("team:${TEAM}")`],
    rowSecurity: true,
  });

const subColumns = [
  ['student', 'varchar', { size: 36 }],
  ['name', 'varchar', { size: 255, required: false }],
  ['email', 'varchar', { size: 255, required: false }],
  ['page', 'varchar', { size: 255 }],
  ['data', 'longtext', {}],
];
for (const [name, type, extra] of subColumns) {
  await step(`column "${SUBMISSIONS}.${name}"`, () =>
    call('POST', `/tablesdb/${DATABASE}/tables/${SUBMISSIONS}/columns/${type}`,
      { key: name, required: true, ...extra }));
}
await waitForColumns(SUBMISSIONS, ['page', 'student']);
await step(`index "${SUBMISSIONS}.page_student"`, () =>
  call('POST', `/tablesdb/${DATABASE}/tables/${SUBMISSIONS}/indexes`,
    { key: 'page_student', type: 'key', columns: ['page', 'student'] }));

if (instructorEmail) {
  const found = await call('GET', `/users?search=${encodeURIComponent(instructorEmail)}`);
  const me = found && found.users.find((u) => (u.email || '').toLowerCase() === instructorEmail);
  if (!me) {
    console.error(`\nNo account with the email ${instructorEmail}. Create one with the site's Sign in button, then run this again.`);
    process.exit(1);
  }
  await step(`${instructorEmail} in team "${TEAM}"`, () =>
    call('POST', `/teams/${TEAM}/memberships`, { userId: me.$id, roles: ['owner'] }));
} else {
  console.log('skipped  instructor account (set INSTRUCTOR_EMAIL to add yours to the team)');
}

// Put the public project settings into the site's script.
const file = new URL('../book/student-accounts.js', import.meta.url);
const js = readFileSync(file, 'utf8')
  .replace(/endpoint: '[^']*'/, `endpoint: '${endpoint}'`)
  .replace(/project: '[^']*'/, `project: '${project}'`);
writeFileSync(file, js);
console.log('updated  book/student-accounts.js with the endpoint and project ID');
console.log('\nDone. If book/student-accounts.js changed, commit and push it.');
