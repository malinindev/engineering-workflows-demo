import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatMoney, renderResult, splitBill } from '../src/calc.js';

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), { tip: 10, grandTotal: 110, perPerson: 55 });
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});

test('formatMoney shows exactly two decimals', () => {
  assert.equal(formatMoney(36.666666666666664), '36.67');
  assert.equal(formatMoney(10), '10.00');
  assert.equal(formatMoney(0), '0.00');
});

test('a 100 bill with 10% tip split three ways is shown as 10.00, 110.00 and 36.67', () => {
  const { tip, grandTotal, perPerson } = splitBill({ total: 100, tipPercent: 10, people: 3 });
  assert.deepEqual([tip, grandTotal, perPerson].map(formatMoney), ['10.00', '110.00', '36.67']);
});

test('formatMoney never uses exponential notation for huge amounts', () => {
  assert.equal(formatMoney(1e21), '1000000000000000000000.00');
});

test('renderResult shows the formatted amounts for a 100 bill, 10% tip, three people', () => {
  const html = renderResult(splitBill({ total: 100, tipPercent: 10, people: 3 }));
  assert.match(html, /id="tip-amount">10\.00</);
  assert.match(html, /id="grand-total">110\.00</);
  assert.match(html, /id="per-person">36\.67</);
  assert.doesNotMatch(html, /36\.666/);
});

test('rejects amounts so large that the result overflows', () => {
  assert.throws(() => splitBill({ total: 1e306, tipPercent: 100000, people: 3 }), RangeError);
});

test('formatMoney shows negative zero as 0.00', () => {
  assert.equal(formatMoney(-0), '0.00');
  assert.equal(formatMoney(-5), '-5.00');
});
