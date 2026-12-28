import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitBill, splitByShares } from '../src/calc.js';

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), { tip: 10, grandTotal: 110, perPerson: 55 });
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});

test('splits by shares, to the cent', () => {
  assert.deepEqual(splitByShares({ total: 100, tipPercent: 0, shares: [2, 1] }), [66.67, 33.33]);
});
