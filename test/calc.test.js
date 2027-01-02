import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatMoney, splitBill } from '../src/calc.js';

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), { tip: 10, grandTotal: 110, perPerson: 55 });
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});

test('shows money with two decimals', () => {
  assert.equal(formatMoney(55), '55.00');
  assert.equal(formatMoney(110 / 3), '36.67');
  assert.equal(formatMoney(0), '0.00');
});

test('shows huge money without an exponent', () => {
  assert.equal(formatMoney(1e21), '1000000000000000000000.00');
});
