import assert from 'node:assert/strict';
import { test } from 'node:test';
import { perPersonLabel, readNumber, splitBill, summaryLine } from '../src/calc.js';

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), { tip: 10, grandTotal: 110, perPerson: 55 });
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});

test('summary line for several people', () => {
  assert.equal(summaryLine({ total: 100, tipPercent: 10, people: 2 }), 'Bill 100 + 10% tip, split 2 ways');
});

test('summary line for one person says "1 way"', () => {
  assert.equal(summaryLine({ total: 100, tipPercent: 10, people: 1 }), 'Bill 100 + 10% tip, split 1 way');
});

test('per-person label names the head count', () => {
  assert.equal(perPersonLabel(1), 'The only person pays');
  assert.equal(perPersonLabel(2), 'Each of 2 people pays');
  assert.equal(perPersonLabel(5), 'Each of 5 people pays');
});

test('readNumber turns empty or unparseable input into NaN so splitBill rejects it', () => {
  assert.ok(Number.isNaN(readNumber({ value: '', validity: { badInput: true } })));
  assert.ok(Number.isNaN(readNumber({ value: '', validity: { badInput: false } })));
  assert.equal(readNumber({ value: '12.5', validity: { badInput: false } }), 12.5);
  assert.throws(() => splitBill({ total: readNumber({ value: '', validity: { badInput: true } }), tipPercent: 10, people: 2 }), RangeError);
});
