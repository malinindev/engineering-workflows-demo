import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isSharesError, parseShares, splitBill } from '../src/calc.js';

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), { tip: 10, grandTotal: 110, perPerson: 55 });
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});

const sum = (list) => list.reduce((a, b) => a + b, 0);

test('splits by shares in whole cents', () => {
  const result = splitBill({ total: 100, tipPercent: 10, people: 3, shares: [2, 1, 1] });
  assert.deepEqual(result.shareCents, [5500, 2750, 2750]);
  assert.equal(result.tip, 10);
  assert.equal(result.grandTotal, 110);
});

test('gives left-over cents to the earlier people on equal remainders', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 3, shares: [1, 1, 1] }).shareCents, [3667, 3667, 3666]);
});

test('gives a left-over cent to the largest remainder, not the first person', () => {
  assert.deepEqual(splitBill({ total: 10, tipPercent: 0, people: 2, shares: [1, 2] }).shareCents, [333, 667]);
});

test('rounds the tip and the total with tip to whole cents', () => {
  const result = splitBill({ total: 33.33, tipPercent: 15, people: 2, shares: [1, 1] });
  assert.equal(result.tip, 5);
  assert.equal(result.grandTotal, 38.33);
  assert.deepEqual(result.shareCents, [1917, 1916]);
});

test('the shares always add up to the total with tip', () => {
  for (const shares of [[1, 1, 1], [7, 1, 1], [3, 5, 11, 2], [1, 1, 1, 1, 1, 1, 1]]) {
    for (const total of [0.01, 10, 33.33, 99.99, 123.45]) {
      const result = splitBill({ total, tipPercent: 12.5, people: shares.length, shares });
      assert.equal(sum(result.shareCents), Math.round(result.grandTotal * 100));
    }
  }
});

test('a bill of 0 costs everyone 0', () => {
  assert.deepEqual(splitBill({ total: 0, tipPercent: 10, people: 2, shares: [2, 1] }).shareCents, [0, 0]);
});

test('the equal split has no per-person list', () => {
  assert.equal('shareCents' in splitBill({ total: 100, tipPercent: 10, people: 2 }), false);
});

test('rejects a zero or fractional share', () => {
  assert.throws(() => splitBill({ total: 10, tipPercent: 0, people: 2, shares: [1, 0] }), RangeError);
  assert.throws(() => splitBill({ total: 10, tipPercent: 0, people: 2, shares: [1, 1.5] }), RangeError);
});

test('empty or blank shares text reads as no shares', () => {
  assert.equal(parseShares('', 3), null);
  assert.equal(parseShares('   ', 3), null);
});

test('reads shares with spaces around them', () => {
  assert.deepEqual(parseShares(' 2 , 1 , 1 ', 3), [2, 1, 1]);
});

test('reports a wrong count of shares', () => {
  assert.throws(() => parseShares('2,1', 3), (error) => isSharesError(error) && error.message === 'Enter one share for each person: 3 people, 2 shares.');
});

test('reports a share that is not a whole number of at least 1', () => {
  for (const text of ['2,0,1', '2,-1,1', '2,1.5,1', '2,a,1', '2,,1', '2,1,1,', '2,1,99999999999999999999']) {
    assert.throws(() => parseShares(text, 3), (error) => isSharesError(error) && error.message === 'Each share must be a whole number of at least 1.', text);
  }
});

test('the People error wins over a shares error', () => {
  assert.throws(() => parseShares('2,1', 0), (error) => error instanceof RangeError && !isSharesError(error));
});
