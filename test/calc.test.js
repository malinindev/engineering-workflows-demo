import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseTotal, splitBill } from '../src/calc.js';

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), { tip: 10, grandTotal: 110, perPerson: 55 });
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});

test('reads a comma or a dot before the cents as the same amount', () => {
  assert.equal(parseTotal('12,50'), 12.5);
  assert.equal(parseTotal('12.50'), 12.5);
  assert.deepEqual(splitBill({ total: parseTotal('12,50'), tipPercent: 10, people: 2 }), { tip: 1.25, grandTotal: 13.75, perPerson: 6.875 });
});

test('reads amounts with digits missing on one side, spaces around or no text at all', () => {
  const amounts = { 100: 100, '.5': 0.5, ',5': 0.5, '5.': 5, '5,': 5, ' 12,50 ': 12.5, '': 0 };
  for (const [text, amount] of Object.entries(amounts)) assert.equal(parseTotal(text), amount, `"${text}"`);
});

test('rejects any other text as a total', () => {
  const error = { name: 'RangeError', message: 'total must be an amount such as 12.50 or 12,50' };
  for (const text of ['12,50,1', '12.50.1', '1,234.50', 'abc', '-5', '12.345', '12,345', '.', ',']) {
    assert.throws(() => parseTotal(text), error, `"${text}"`);
  }
});
