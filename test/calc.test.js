import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitBill } from '../src/calc.js';

const sum = (values) => values.reduce((a, b) => a + b, 0);

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), { tip: 1000, total: 11000, shares: [5500, 5500] });
});

test('15% on 100 for 3 people gives the leftover cent to the first person', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 15, people: 3 }), { tip: 1500, total: 11500, shares: [3834, 3833, 3833] });
});

test('0% keeps the bill as the total and splits equally', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 0, people: 2 }), { tip: 0, total: 10000, shares: [5000, 5000] });
});

test('leftover cents go one each to the first people in order', () => {
  assert.deepEqual(splitBill({ total: 0.05, tipPercent: 0, people: 3 }).shares, [2, 2, 1]);
  assert.deepEqual(splitBill({ total: 0.02, tipPercent: 0, people: 5 }).shares, [1, 1, 0, 0, 0]);
});

test('shares are whole cents, differ by at most one and sum to the total', () => {
  for (const total of [33.33, 100, 1.005, 0.01, 87.5, 0]) {
    for (const tipPercent of [0, 10, 15, 20]) {
      for (const people of [1, 2, 3, 7, 11]) {
        const result = splitBill({ total, tipPercent, people });
        assert.equal(result.shares.length, people);
        assert.ok(result.shares.every(Number.isInteger));
        assert.ok(Math.max(...result.shares) - Math.min(...result.shares) <= 1);
        assert.equal(sum(result.shares), result.total);
        assert.equal(result.total, Math.round(total * 100) + result.tip);
      }
    }
  }
});

test('33.33 for 7 people at 20%', () => {
  const result = splitBill({ total: 33.33, tipPercent: 20, people: 7 });
  assert.equal(result.tip, 667);
  assert.equal(result.total, 4000);
  assert.equal(sum(result.shares), 4000);
});

test('rounds a half-cent tip up', () => {
  assert.equal(splitBill({ total: 0.05, tipPercent: 10, people: 1 }).tip, 1);
});

test('one person pays everything', () => {
  assert.deepEqual(splitBill({ total: 20, tipPercent: 10, people: 1 }).shares, [2200]);
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});

test('rejects non-whole people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 2.5 }), /people must be a whole number of at least 1/);
});

test('rejects a negative bill', () => {
  assert.throws(() => splitBill({ total: -1, tipPercent: 10, people: 2 }), /total must be a non-negative number/);
});
