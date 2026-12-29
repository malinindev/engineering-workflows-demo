import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

test('the footer says the page is made for dinners with friends and family', async () => {
  const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
  const footer = html.match(/<footer[^>]*>([\s\S]*?)<\/footer>/);
  assert.ok(footer, 'public/index.html has no <footer>');
  assert.equal(footer[1].trim(), 'Made for dinners with friends and family');
});
