import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitBill } from '../src/calc.js';

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), { tip: 10, grandTotal: 110, perPerson: 55, tipPerPerson: 5 });
});

test('splits the tip evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 4 }), { tip: 10, grandTotal: 110, perPerson: 27.5, tipPerPerson: 2.5 });
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});
