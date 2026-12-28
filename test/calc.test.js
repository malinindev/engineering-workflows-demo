import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitBill, splitCsv } from '../src/calc.js';

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), { tip: 10, grandTotal: 110, perPerson: 55 });
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});

const csvOf = (input) => splitCsv(input, splitBill(input));

test('writes the CSV of a split: a header and one line', () => {
  assert.equal(csvOf({ total: 100, tipPercent: 10, people: 2 }), 'Bill total,Tip %,People,Each pays\n100.00,10,2,55.00\n');
});

test('rounds the share to the cent in the CSV', () => {
  assert.equal(csvOf({ total: 100, tipPercent: 10, people: 3 }).split('\n')[1], '100.00,10,3,36.67');
});

test('keeps trailing zeros in the CSV', () => {
  assert.equal(csvOf({ total: 59.9, tipPercent: 0, people: 1 }).split('\n')[1], '59.90,0,1,59.90');
});

test('writes a zero bill as 0.00 in the CSV', () => {
  assert.equal(csvOf({ total: 0, tipPercent: 10, people: 2 }).split('\n')[1], '0.00,10,2,0.00');
});

test('writes no thousands separator in the CSV', () => {
  assert.equal(csvOf({ total: 1234.5, tipPercent: 0, people: 1 }).split('\n')[1], '1234.50,0,1,1234.50');
});

test('rounds a half cent as the page shows it in the CSV', () => {
  assert.equal(csvOf({ total: 2.01, tipPercent: 0, people: 2 }).split('\n')[1], '2.01,0,2,1.01');
});
