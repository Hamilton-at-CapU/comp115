// Create the Appwrite database that stores students' saved work, and put the
// project ID into book/student-accounts.js.
//
// Run once, on your own computer, from the repository root (Node 18 or later):
//
//   APPWRITE_PROJECT=<project ID> APPWRITE_API_KEY=<API key> node workflow/appwrite_setup.mjs
//
// The API key needs the scopes databases.read, databases.write, tables.read,
// tables.write, columns.read and columns.write. It is a secret: keep it out of
// the repository, and delete it in the Appwrite console when this has run.
// Set APPWRITE_ENDPOINT too if the project is not in the Toronto region.
// Running it again is safe: anything that already exists is left as it is.

import { readFileSync, writeFileSync } from 'node:fs';

const endpoint = (process.env.APPWRITE_ENDPOINT || 'https://tor.cloud.appwrite.io/v1').replace(/\/$/, '');
const project = process.env.APPWRITE_PROJECT;
const key = process.env.APPWRITE_API_KEY;
const DATABASE = 'comp115';
const TABLE = 'progress';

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

async function step(label, fn) {
  const made = await fn();
  console.log(`${made ? 'created' : 'exists '}  ${label}`);
}

await step(`database "${DATABASE}"`, () =>
  call('POST', '/tablesdb', { databaseId: DATABASE, name: 'COMP 115' }));

// Signed-in students may add rows; each row can be read and changed only by
// the student who made it (row security).
await step(`table "${TABLE}"`, () =>
  call('POST', `/tablesdb/${DATABASE}/tables`, {
    tableId: TABLE,
    name: 'Saved work',
    permissions: ['create("users")'],
    rowSecurity: true,
  }));

await step('column "page"', () =>
  call('POST', `/tablesdb/${DATABASE}/tables/${TABLE}/columns/varchar`, { key: 'page', size: 255, required: true }));

await step('column "cells"', () =>
  call('POST', `/tablesdb/${DATABASE}/tables/${TABLE}/columns/longtext`, { key: 'cells', required: true }));

// Put the public project settings into the site's script.
const file = new URL('../book/student-accounts.js', import.meta.url);
const js = readFileSync(file, 'utf8')
  .replace(/endpoint: '[^']*'/, `endpoint: '${endpoint}'`)
  .replace(/project: '[^']*'/, `project: '${project}'`);
writeFileSync(file, js);
console.log('updated  book/student-accounts.js with the endpoint and project ID');
console.log('\nDone. Commit book/student-accounts.js and push to publish the sign-in button.');
