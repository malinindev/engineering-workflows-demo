import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatMoney, splitBill } from '../src/calc.js';

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), { tip: 10, grandTotal: 110, perPerson: 55 });
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});

test('formats an amount of money with two decimals', () => {
  assert.equal(formatMoney(36.666666666666664), '36.67');
  assert.equal(formatMoney(55), '55.00');
  assert.equal(formatMoney(0.5), '0.50');
});

test('rounds a half cent up', () => {
  assert.equal(formatMoney(1.275), '1.28');
  assert.equal(formatMoney(1.005), '1.01');
  assert.equal(formatMoney(12.075), '12.08');
});
