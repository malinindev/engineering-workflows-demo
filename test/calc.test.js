import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitBill } from '../src/calc.js';

const toCents = (shares) => shares.map((share) => Math.round(share * 100));
const sum = (numbers) => numbers.reduce((total, number) => total + number, 0);

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), {
    tip: 10,
    grandTotal: 110,
    perPerson: 55,
    shares: [55, 55],
  });
});

test('gives the extra cent to the first people', () => {
  const { shares } = splitBill({ total: 100, tipPercent: 0, people: 3 });
  assert.deepEqual(shares, [33.34, 33.33, 33.33]);
  assert.equal(sum(toCents(shares)), 10000);
});

test('splits cents that divide evenly or leave one cent over', () => {
  assert.deepEqual(splitBill({ total: 10, tipPercent: 0, people: 4 }).shares, [2.5, 2.5, 2.5, 2.5]);
  assert.deepEqual(splitBill({ total: 0.05, tipPercent: 0, people: 2 }).shares, [0.03, 0.02]);
});

test('one person pays everything and a zero bill costs nothing', () => {
  assert.deepEqual(splitBill({ total: 12.34, tipPercent: 0, people: 1 }).shares, [12.34]);
  assert.deepEqual(splitBill({ total: 0, tipPercent: 10, people: 3 }).shares, [0, 0, 0]);
});

test('shares are whole cents that add up to the grand total', () => {
  for (const [total, tipPercent, people] of [[0.1 + 0.2, 0, 3], [19.99, 15, 4], [19.99, 15, 5], [19.99, 15, 7]]) {
    const { shares, grandTotal } = splitBill({ total, tipPercent, people });
    const cents = toCents(shares);
    assert.equal(shares.length, people);
    assert.ok(shares.every((share, index) => cents[index] / 100 === share));
    assert.equal(sum(cents), Math.round(grandTotal * 100));
    assert.ok(cents.every((cent, index) => index === 0 || cent <= cents[index - 1]));
    assert.ok(cents[0] - cents[cents.length - 1] <= 1);
  }
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});

test('accepts up to 1000 people and rejects more', () => {
  assert.equal(splitBill({ total: 100, tipPercent: 0, people: 1000 }).shares.length, 1000);
  for (const people of [1001, 2 ** 32, 1e8, Infinity]) {
    assert.throws(() => splitBill({ total: 100, tipPercent: 0, people }), RangeError);
  }
});
