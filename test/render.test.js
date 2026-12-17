import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderResult } from '../public/render.js';

test('renders the exact result markup', () => {
  assert.equal(
    renderResult({ tip: 10, grandTotal: 110, perPerson: 55 }),
    '<p>Tip: <strong id="tip-amount">10</strong></p>\n      <p>Total with tip: <strong id="grand-total">110</strong></p>\n      <p>Each person pays: <strong id="per-person">55</strong></p>',
  );
});

test('prints numbers raw, without rounding', () => {
  const html = renderResult({ tip: 10, grandTotal: 110, perPerson: 3.3333333333333335 });
  assert.ok(html.includes('3.3333333333333335'));
});

test('contains the three result ids', () => {
  const html = renderResult({ tip: 1, grandTotal: 2, perPerson: 3 });
  for (const id of ['tip-amount', 'grand-total', 'per-person']) {
    assert.ok(html.includes(`id="${id}"`), id);
  }
});
