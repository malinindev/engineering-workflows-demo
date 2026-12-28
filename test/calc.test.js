import assert from 'node:assert/strict';
import { test } from 'node:test';
import { roundUpShare, splitBill } from '../src/calc.js';

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), { tip: 10, grandTotal: 110, perPerson: 55 });
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});

test('rounds the share up and gives the extra tip', () => {
  const split = splitBill({ total: 100, tipPercent: 10, people: 3 });
  const { roundedPerPerson, extraTip } = roundUpShare(split, 3);
  assert.equal(roundedPerPerson, 37);
  assert.ok(Math.abs(extraTip - 1) < 0.005);
});

test('keeps a whole share and adds no tip', () => {
  const { roundedPerPerson, extraTip } = roundUpShare(splitBill({ total: 100, tipPercent: 10, people: 2 }), 2);
  assert.equal(roundedPerPerson, 55);
  assert.ok(Math.abs(extraTip) < 0.005);
});

test('rounds 18.33 up to 19, not to the nearest whole number', () => {
  const { roundedPerPerson, extraTip } = roundUpShare(splitBill({ total: 100, tipPercent: 10, people: 6 }), 6);
  assert.equal(roundedPerPerson, 19);
  assert.ok(Math.abs(extraTip - 4) < 0.005);
});

test('ignores float noise on a whole share', () => {
  const { roundedPerPerson, extraTip } = roundUpShare(splitBill({ total: 10.8, tipPercent: 150, people: 3 }), 3);
  assert.equal(roundedPerPerson, 9);
  assert.equal(extraTip.toFixed(2), '0.00');
});
