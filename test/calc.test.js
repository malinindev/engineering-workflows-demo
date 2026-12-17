import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitBill } from '../src/calc.js';

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), { tip: 10, grandTotal: 110, perPerson: 55 });
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});

test('roundUp rounds per person up and recomputes the total', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 3, roundUp: true }), { tip: 10, grandTotal: 111, perPerson: 37 });
});

test('roundUp leaves an already whole share unchanged', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2, roundUp: true }), { tip: 10, grandTotal: 110, perPerson: 55 });
});

test('roundUp rounds to cents before ceil', () => {
  assert.equal(splitBill({ total: 10.004, tipPercent: 0, people: 1, roundUp: true }).perPerson, 10);
});

test('roundUp off keeps the raw share', () => {
  const r = splitBill({ total: 100, tipPercent: 10, people: 3, roundUp: false });
  assert.ok(Math.abs(r.grandTotal - 110) < 1e-9);
  assert.ok(Math.abs(r.perPerson - 36.666666666666664) < 1e-9);
});

test('roundUp still rejects invalid people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0, roundUp: true }), RangeError);
});
