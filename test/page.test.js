import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');

test('reset button exists, is type=button and sits after the form', () => {
  const button = html.match(/<button[^>]*id="reset"[^>]*>/);
  assert.ok(button, '#reset button missing');
  assert.match(button[0], /type="button"/);
  assert.ok(html.indexOf('id="reset"') > html.indexOf('</form>'));
});

test('input defaults that form.reset() restores are 100, 10, 2', () => {
  for (const [id, value] of [['total', '100'], ['tip', '10'], ['people', '2']]) {
    const input = html.match(new RegExp(`<input[^>]*id="${id}"[^>]*>`));
    assert.ok(input, `#${id} missing`);
    assert.match(input[0], new RegExp(`value="${value}"`));
  }
});
