import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatMoneyInput, splitBill } from '../src/calc.js';

const sum = (values) => Math.round(values.reduce((total, value) => total + value * 100, 0)) / 100;

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), {
    tip: 10,
    grandTotal: 110,
    perPerson: 55,
    shares: [55, 55],
    extra: 0,
  });
});

test('splits cents so the shares add up exactly, leftover cents to the first people', () => {
  const result = splitBill({ total: 100, tipPercent: 15, people: 3 });
  assert.deepEqual(result.shares, [38.34, 38.33, 38.33]);
  assert.equal(sum(result.shares), 115);
  assert.equal(result.extra, 0);
  assert.equal(result.perPerson, 115 / 3);
});

test('handles one person', () => {
  assert.deepEqual(splitBill({ total: 20, tipPercent: 10, people: 1 }).shares, [22]);
});

test('handles a zero total', () => {
  const result = splitBill({ total: 0, tipPercent: 15, people: 3, roundUp: true });
  assert.deepEqual(result.shares, [0, 0, 0]);
  assert.equal(result.extra, 0);
});

test('rounds every share up to a whole unit and reports the extra', () => {
  const result = splitBill({ total: 100, tipPercent: 15, people: 3, roundUp: true });
  assert.deepEqual(result.shares, [39, 39, 39]);
  assert.equal(result.extra, 2);
});

test('does not round up exact whole shares', () => {
  const result = splitBill({ total: 90, tipPercent: 0, people: 3, roundUp: true });
  assert.deepEqual(result.shares, [30, 30, 30]);
  assert.equal(result.extra, 0);
});

test('does not round up a float-noise total', () => {
  const noisy = 0.1 * 3 * 10;
  assert.notEqual(noisy, 3);
  const result = splitBill({ total: noisy, tipPercent: 0, people: 1, roundUp: true });
  assert.deepEqual(result.shares, [3]);
  assert.equal(result.extra, 0);
});

test('returns totals in whole cents that match the shares, also on a half-cent total', () => {
  for (const roundUp of [false, true]) {
    const result = splitBill({ total: 20.05, tipPercent: 10, people: 2, roundUp });
    assert.equal(result.grandTotal, 22.06);
    assert.equal(result.tip, 2.01);
    assert.equal(result.extra, Math.round((sum(result.shares) - result.grandTotal) * 100) / 100);
  }
  assert.equal(sum(splitBill({ total: 20.05, tipPercent: 10, people: 2 }).shares), 22.06);
  assert.equal(splitBill({ total: 20.05, tipPercent: 10, people: 2, roundUp: true }).extra, 1.94);
});

test('rejects more people than the limit', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 1001 }), RangeError);
  assert.equal(splitBill({ total: 100, tipPercent: 10, people: 1000 }).shares.length, 1000);
});

test('with rounding, shares are whole, not below the cent share, and extra is non-negative', () => {
  for (const people of [1, 2, 3, 4, 7]) {
    const plain = splitBill({ total: 83.37, tipPercent: 12.5, people });
    const rounded = splitBill({ total: 83.37, tipPercent: 12.5, people, roundUp: true });
    rounded.shares.forEach((share, index) => {
      assert.ok(Number.isInteger(share));
      assert.ok(share >= plain.shares[index]);
    });
    assert.ok(rounded.extra >= 0);
    assert.equal(rounded.extra, Math.round((sum(rounded.shares) - sum(plain.shares)) * 100) / 100);
  }
});

test('rejects zero people, with or without rounding', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0, roundUp: true }), RangeError);
});

test('rejects a negative total or tip', () => {
  assert.throws(() => splitBill({ total: -1, tipPercent: 10, people: 2, roundUp: true }), RangeError);
  assert.throws(() => splitBill({ total: 1, tipPercent: -10, people: 2 }), RangeError);
});

test('formatMoneyInput shows a typed or stepped amount with two decimals', () => {
  assert.equal(formatMoneyInput('100.1'), '100.10');
  assert.equal(formatMoneyInput('25.5'), '25.50');
  assert.equal(formatMoneyInput('100'), '100.00');
  assert.equal(formatMoneyInput('0'), '0.00');
  assert.equal(formatMoneyInput('100.00'), '100.00');
});

test('formatMoneyInput leaves empty or invalid text alone', () => {
  assert.equal(formatMoneyInput(''), '');
  assert.equal(formatMoneyInput('  '), '  ');
});
