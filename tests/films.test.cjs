const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

// Every film listed has its three files: a missing one only shows when someone opens that film.
test('every film has its preview, poster and full video', () => {
  const list = fs.readFileSync(path.join(__dirname, '../app/_site/work/films.ts'), 'utf8');
  const files = [...list.matchAll(/(?:preview|poster|full):'([^']+)'/g)].map((m) => m[1]);
  assert.equal(files.length, 32 * 3);
  for (const file of files) assert.ok(fs.existsSync(path.join(__dirname, '../public', file)), file);
});
