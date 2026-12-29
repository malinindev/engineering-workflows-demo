import assert from 'node:assert/strict';
import { test } from 'node:test';
import { errorSentence, splitBill } from '../src/calc.js';

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), { tip: 10, grandTotal: 110, perPerson: 55 });
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});

test('turns the error of each field into a sentence', () => {
  const messageOf = input => {
    try {
      splitBill({ total: 100, tipPercent: 10, people: 2, ...input });
    } catch (error) {
      return errorSentence(error.message);
    }
  };
  assert.equal(messageOf({ total: -1 }), 'Total must be a non-negative number.');
  assert.equal(messageOf({ tipPercent: -1 }), 'Tip must be a non-negative number.');
  assert.equal(messageOf({ people: 0 }), 'People must be a whole number of at least 1.');
});

test('leaves the error splitBill throws as it is', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: -1, people: 2 }), { message: 'tipPercent must be a non-negative number' });
});
