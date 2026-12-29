import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatSplitLine, splitBill } from '../src/calc.js';

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), { tip: 10, grandTotal: 110, perPerson: 55 });
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});

const line = (total, tipPercent, people) => formatSplitLine({ total, tipPercent, people });

test('formats the line of a plain result', () => {
  assert.equal(line(100, 10, 2), 'Bill 100.00 + 10% tip (10.00) = 110.00, split 2 ways: 55.00 each');
});

test('rounds the share to the cent', () => {
  assert.equal(line(110, 0, 3), 'Bill 110.00 + 0% tip (0.00) = 110.00, split 3 ways: 36.67 each');
});

test('rounds halves up and words one person as 1 way', () => {
  assert.equal(line(45.5, 15, 1), 'Bill 45.50 + 15% tip (6.83) = 52.33, split 1 way: 52.33 each');
});

test('rounds each amount once from exact values', () => {
  assert.equal(line(0.7, 15, 2), 'Bill 0.70 + 15% tip (0.11) = 0.81, split 2 ways: 0.40 each');
});

test('rounds an exact half cent share up', () => {
  assert.match(line(2.01, 0, 2), /: 1\.01 each$/);
});

test('rounds the tip and total of 19.99 at 15%', () => {
  assert.match(line(19.99, 15, 1), /\(3\.00\) = 22\.99,/);
});

test('shows zero amounts with two decimals', () => {
  assert.equal(line(0, 10, 2), 'Bill 0.00 + 10% tip (0.00) = 0.00, split 2 ways: 0.00 each');
});

test('has no thousands separator and no line break', () => {
  const result = line(1234567.89, 0, 1);
  assert.match(result, /^Bill 1234567\.89 /);
  assert.doesNotMatch(result, /\n/);
});

test('gives no line for amounts that are not finite', () => {
  assert.equal(line(1e308, 100, 2), null);
});

test('keeps cents exact just below 1e12 and gives no line from 1e12', () => {
  assert.equal(
    line(999999999999.99, 0, 1),
    'Bill 999999999999.99 + 0% tip (0.00) = 999999999999.99, split 1 way: 999999999999.99 each',
  );
  assert.equal(line(1e12, 0, 1), null);
});

test('rejects zero people like splitBill', () => {
  assert.throws(() => line(100, 10, 0), /people must be a whole number/);
});

test('gives no line when only the tip pushes the total to 1e12', () => {
  assert.equal(line(500000000000, 100, 1), null);
  assert.match(line(499999999999.99, 100, 1), /= 999999999999\.98,/);
});
