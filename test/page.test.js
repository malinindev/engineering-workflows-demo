import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

test('the result section starts with a hint to calculate', async () => {
  const page = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
  assert.match(page, /<section id="result"[^>]*>\s*<p>Press Calculate to see the split<\/p>\s*<\/section>/);
});
