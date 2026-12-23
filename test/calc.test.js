import assert from 'node:assert/strict';
import { test } from 'node:test';
import { matchQuickTip, quickTips, splitBill } from '../src/calc.js';

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), { tip: 10, grandTotal: 110, perPerson: 55 });
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});

test('quick tips are 5, 10 and 15 in display order', () => {
  assert.deepEqual(quickTips, [5, 10, 15]);
});

test('a quick tip matches its own number as text', () => {
  assert.equal(matchQuickTip('5'), 5);
  assert.equal(matchQuickTip('10'), 10);
  assert.equal(matchQuickTip('15'), 15);
});

test('a quick tip matches the same number written another way', () => {
  assert.equal(matchQuickTip('10.0'), 10);
  assert.equal(matchQuickTip('15.00'), 15);
  assert.equal(matchQuickTip('05'), 5);
});

test('other numbers match no quick tip', () => {
  assert.equal(matchQuickTip('7'), undefined);
  assert.equal(matchQuickTip('12.5'), undefined);
  assert.equal(matchQuickTip('0'), undefined);
});

test('an empty or blank value matches no quick tip', () => {
  assert.equal(matchQuickTip(''), undefined);
  assert.equal(matchQuickTip('   '), undefined);
});

test('text that is not a number matches no quick tip', () => {
  assert.equal(matchQuickTip('abc'), undefined);
  assert.equal(matchQuickTip('1e1x'), undefined);
});
