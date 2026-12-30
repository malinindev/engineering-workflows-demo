import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitBill } from '../src/calc.js';

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), { tip: 10, grandTotal: 110, perPerson: 55, withoutTipPerPerson: 50 });
});

test('splits the bill without the tip', () => {
  assert.equal(splitBill({ total: 90, tipPercent: 10, people: 4 }).withoutTipPerPerson, 22.5);
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});
