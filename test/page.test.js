import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');

test('the default bill amount is shown with two decimals', () => {
  const match = html.match(/<input id="total"[^>]*value="([^"]*)"/);
  assert.ok(match, 'total input has a default value');
  assert.match(match[1], /^\d+\.\d{2}$/);
});
