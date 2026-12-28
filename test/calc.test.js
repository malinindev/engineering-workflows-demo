import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatMoney, splitBill } from '../src/calc.js';

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), { tip: 10, grandTotal: 110, perPerson: 55 });
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});

test('writes money with two decimals', () => {
  assert.equal(formatMoney(55), '55.00');
  assert.equal(formatMoney(36.666666666666664), '36.67');
  assert.equal(formatMoney(0), '0.00');
});

test('rounds an exact half cent up', () => {
  const { perPerson } = splitBill({ total: 2.01, tipPercent: 0, people: 2 });
  assert.equal(formatMoney(perPerson), '1.01');
});
