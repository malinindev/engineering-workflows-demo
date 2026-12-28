import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitBill } from '../src/calc.js';

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), { tip: 10, grandTotal: 110, perPerson: 55 });
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});

test('rounds shares up to the cent so that they cover the whole bill', () => {
  const { grandTotal, perPerson } = splitBill({ total: 100, tipPercent: 0, people: 3 });
  assert.equal(perPerson, 33.34);
  assert.ok(perPerson * 3 >= grandTotal);
});

test('keeps shares that are already whole cents', () => {
  assert.equal(splitBill({ total: 19.99, tipPercent: 0, people: 1 }).perPerson, 19.99);
  assert.equal(splitBill({ total: 8.7, tipPercent: 0, people: 2 }).perPerson, 4.35);
});
