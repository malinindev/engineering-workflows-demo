import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QUICK_TIP_PERCENTS, findQuickTipPercent, splitBill } from '../src/calc.js';

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), { tip: 10, grandTotal: 110, perPerson: 55 });
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});

test('the quick tips are 5, 10 and 15 percent', () => {
  assert.deepEqual(QUICK_TIP_PERCENTS, [5, 10, 15]);
});

test('a quick tip matches the field text that reads as its number', () => {
  assert.equal(findQuickTipPercent('5'), 5);
  assert.equal(findQuickTipPercent('10'), 10);
  assert.equal(findQuickTipPercent('15'), 15);
  assert.equal(findQuickTipPercent('15.0'), 15);
});

test('no quick tip matches other numbers or a blank field', () => {
  for (const text of ['12', '5.5', '0', '', '   ']) {
    assert.equal(findQuickTipPercent(text), null, JSON.stringify(text));
  }
});
