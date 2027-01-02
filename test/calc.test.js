import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitBill } from '../src/calc.js';

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), { tip: 10, grandTotal: 110, perPerson: 55 });
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});

test('rejects a bill whose total with tip overflows', () => {
  assert.throws(
    () => splitBill({ total: 1e308, tipPercent: 100, people: 1 }),
    { name: 'RangeError', message: 'the bill is too large to split' },
  );
});

test('rejects an overflowing bill however many people share it', () => {
  assert.throws(
    () => splitBill({ total: 1e308, tipPercent: 100, people: 2 }),
    { name: 'RangeError', message: 'the bill is too large to split' },
  );
});

test('still splits a large bill that stays finite', () => {
  assert.deepEqual(splitBill({ total: 1e307, tipPercent: 10, people: 1 }), {
    tip: 1e307 * 0.1,
    grandTotal: 1e307 + 1e307 * 0.1,
    perPerson: 1e307 + 1e307 * 0.1,
  });
});
