import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitBill, splitFileName, splitText } from '../src/calc.js';

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), { tip: 10, grandTotal: 110, perPerson: 55 });
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});

const lines = (inputs) => splitText(inputs, splitBill(inputs));

test('writes the five lines of the split', () => {
  assert.equal(
    lines({ total: 100, tipPercent: 10, people: 2 }),
    'Bill: 100.00\nTip: 10%\nTotal with tip: 110.00\nPeople: 2\nEach person pays: 55.00\n',
  );
});

test('rounds the share to two decimals', () => {
  const text = lines({ total: 100, tipPercent: 15, people: 3 });
  assert.match(text, /^Total with tip: 115\.00$/m);
  assert.match(text, /^Each person pays: 38\.33$/m);
});

test('keeps trailing zeros of money and none added to tip and people', () => {
  assert.equal(
    lines({ total: 59.9, tipPercent: 0, people: 1 }),
    'Bill: 59.90\nTip: 0%\nTotal with tip: 59.90\nPeople: 1\nEach person pays: 59.90\n',
  );
});

test('writes a zero bill as 0.00', () => {
  const text = lines({ total: 0, tipPercent: 10, people: 2 });
  assert.match(text, /^Bill: 0\.00$/m);
  assert.match(text, /^Total with tip: 0\.00$/m);
  assert.match(text, /^Each person pays: 0\.00$/m);
});

test('writes no thousands separator', () => {
  assert.match(lines({ total: 1234.5, tipPercent: 0, people: 1 }), /^Bill: 1234\.50$/m);
});

test('writes a huge bill as whole digits, never in exponent form', () => {
  const text = lines({ total: 1e21, tipPercent: 0, people: 1 });
  assert.match(text, /^Bill: 1000000000000000000000\.00$/m);
  assert.doesNotMatch(text, /e\+/);
});

test('names the file after the local date, not the UTC one', () => {
  const zone = process.env.TZ;
  process.env.TZ = 'America/Los_Angeles';
  try {
    assert.equal(splitFileName(new Date(2027, 0, 5, 23, 30)), 'split-2027-01-05.txt');
  } finally {
    if (zone === undefined) delete process.env.TZ;
    else process.env.TZ = zone;
  }
});

test('keeps a two-digit month and day in the file name', () => {
  assert.equal(splitFileName(new Date(2026, 11, 22, 12)), 'split-2026-12-22.txt');
});
