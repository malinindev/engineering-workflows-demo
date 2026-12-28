import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitBill } from '../src/calc.js';
import { addRecentCalculation, formatMoney, recentEntryText } from '../src/recent.js';

function calculate(total, tipPercent, people) {
  const inputs = { total, tipPercent, people };
  return [inputs, splitBill(inputs)];
}

function add(list, total, tipPercent, people) {
  const [inputs, result] = calculate(total, tipPercent, people);
  return addRecentCalculation(list, inputs, result);
}

function totals(list) {
  return list.map((entry) => entry.total);
}

test('an entry shows the bill, the tip, the people and the share', () => {
  const list = add([], 100, 10, 2);
  assert.equal(list.length, 1);
  assert.equal(recentEntryText(list[0]), 'Bill 100.00, tip 10% (10.00), 2 people, 55.00 each');
});

test('says "1 person" for one person', () => {
  const list = add([], 10, 0, 1);
  assert.equal(recentEntryText(list[0]), 'Bill 10.00, tip 0% (0.00), 1 person, 10.00 each');
});

test('keeps three entries, newest first', () => {
  let list = [];
  for (const total of [100, 80, 60, 40]) list = add(list, total, 10, 2);
  assert.deepEqual(totals(list), [40, 60, 80]);
});

test('repeats are kept and the oldest is dropped', () => {
  let list = [];
  for (const total of [1, 2, 3, 2]) list = add(list, total, 10, 2);
  assert.deepEqual(totals(list), [2, 3, 2]);
});

test('the same calculation twice gives two equal entries', () => {
  const list = add(add([], 100, 10, 2), 100, 10, 2);
  assert.equal(list.length, 2);
  assert.deepEqual(list[0], list[1]);
});

test('a result that is not finite is not recorded', () => {
  const [inputs, result] = calculate(1e308, 100, 2);
  assert.deepEqual(addRecentCalculation([], inputs, result), []);
  const list = add([], 100, 10, 2);
  assert.deepEqual(addRecentCalculation(list, inputs, result), list);
});

test('a half cent is rounded up, also when the calculation lands just under it', () => {
  const cases = [
    [2.01, 0, 2, '1.01'],
    [20.4, 15, 4, '5.87'],
    [24.2, 10, 4, '6.66'],
    [23.4, 15, 2, '13.46'],
  ];
  for (const [total, tipPercent, people, expected] of cases) {
    const [entry] = add([], total, tipPercent, people);
    assert.ok(recentEntryText(entry).endsWith(`${expected} each`), `${total} / ${tipPercent} / ${people}`);
  }
});

test('an entry keeps the unrounded numbers', () => {
  const [entry] = add([], 100.01, 15, 3);
  assert.equal(entry.total, 100.01);
  assert.equal(entry.tipPercent, 15);
  assert.equal(entry.people, 3);
  assert.equal(entry.perPerson, 38.33716666666667);
  assert.match(recentEntryText(entry), /38\.34 each$/);
});

test('inputs of higher precision are kept, only the text is rounded', () => {
  const [entry] = add([], 100.005, 10, 2);
  assert.equal(entry.total, 100.005);
  assert.match(recentEntryText(entry), /^Bill 100\.01,/);
});

test('later changes to the inputs or the given list do not reach an entry', () => {
  const [inputs, result] = calculate(100, 10, 2);
  const given = [];
  const list = addRecentCalculation(given, inputs, result);
  inputs.total = 250;
  assert.equal(list[0].total, 100);
  assert.deepEqual(given, []);

  const longer = add(list, 5, 0, 1);
  assert.equal(list.length, 1);
  assert.equal(longer.length, 2);
});

test('money has two decimals and no group separator', () => {
  assert.equal(formatMoney(0), '0.00');
  assert.equal(formatMoney(0.5), '0.50');
  assert.equal(formatMoney(5), '5.00');
  assert.equal(formatMoney(1000), '1000.00');
  assert.equal(formatMoney(1234567.891), '1234567.89');
});

test('very large amounts keep their value and do not throw', () => {
  assert.equal(formatMoney(5e9), '5000000000.00');
  assert.equal(formatMoney(1e300), `${BigInt(1e300)}.00`);
  assert.equal(formatMoney(1e307), `${BigInt(1e307)}.00`);
});
