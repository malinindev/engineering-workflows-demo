import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatMoney, splitBill, splitToCsv } from '../src/calc.js';

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), { tip: 10, grandTotal: 110, perPerson: 55 });
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});

test('writes money with two decimals', () => {
  assert.equal(formatMoney(55), '55.00');
  assert.equal(formatMoney(36.666666666666664), '36.67');
  assert.equal(formatMoney(0), '0.00');
});

test('rounds an exact half cent up', () => {
  const { perPerson } = splitBill({ total: 2.01, tipPercent: 0, people: 2 });
  assert.equal(formatMoney(perPerson), '1.01');
});

test('writes the split as two CSV lines', () => {
  assert.equal(
    splitToCsv({ total: 100, tipPercent: 10, people: 2, perPerson: 55 }),
    'Bill total,Tip %,People,Each pays\n100.00,10,2,55.00',
  );
});

test('rounds the share in the CSV to the cent', () => {
  const { perPerson } = splitBill({ total: 100, tipPercent: 10, people: 3 });
  assert.equal(splitToCsv({ total: 100, tipPercent: 10, people: 3, perPerson }).split('\n')[1], '100.00,10,3,36.67');
});

test('writes an empty bill in the CSV', () => {
  assert.equal(splitToCsv({ total: 0, tipPercent: 0, people: 1, perPerson: 0 }).split('\n')[1], '0.00,0,1,0.00');
});

test('rounds an exact half cent up after a tip', () => {
  assert.equal(formatMoney(splitBill({ total: 17.4, tipPercent: 15, people: 2 }).perPerson), '10.01');
  assert.equal(formatMoney(splitBill({ total: 10.2, tipPercent: 10, people: 4 }).perPerson), '2.81');
});

test('writes tiny amounts as zero', () => {
  assert.equal(formatMoney(5e-7), '0.00');
});
