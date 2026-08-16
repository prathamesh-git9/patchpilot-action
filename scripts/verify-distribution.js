'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const allowed = new Set([
  '.gitattributes', '.github/workflows/ci.yml', '.gitignore', 'README.md', 'SECURITY.md', 'action.yml',
  'dist/index.js', 'dist/licenses.txt', 'fixtures/client/client.js', 'fixtures/client/client.py',
  'fixtures/openapi.v1.json', 'fixtures/openapi.v2.json', 'scripts/verify-distribution.js'
]);
const files = [];

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === '.git') continue;
    if (entry.isSymbolicLink()) throw new Error(`Public distribution cannot contain symlink ${entry.name}.`);
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(full);
    else files.push(path.relative(root, full).replaceAll('\\', '/'));
  }
}

walk(root);
for (const file of files) if (!allowed.has(file)) throw new Error(`Unexpected public distribution file: ${file}.`);
for (const file of allowed) if (!files.includes(file)) throw new Error(`Required public distribution file is missing: ${file}.`);

const action = fs.readFileSync(path.join(root, 'action.yml'), 'utf8');
if (!/^runs:\r?\n  using: node24\r?\n  main: dist\/index\.js$/m.test(action)) throw new Error('Action runtime entry point is invalid.');
if (fs.statSync(path.join(root, 'dist', 'index.js')).size > 512 * 1024) throw new Error('Bundled Action exceeds 512 KB.');

const bundle = fs.readFileSync(path.join(root, 'dist', 'index.js'));
console.log(`Verified ${files.length} allowlisted files; bundle sha256:${crypto.createHash('sha256').update(bundle).digest('hex')}.`);
