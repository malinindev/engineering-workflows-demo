import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cashSplit, splitBill } from '../src/calc.js';

const g = (...pairs) => pairs.map(([people, amount]) => ({ people, amount }));
const split = (total, tipPercent, people, step) => cashSplit({ total, tipPercent, people, step });

function check(input, expected) {
  assert.deepEqual(split(...input), expected);
}

test('three people at every step (AE1)', () => {
  check([100, 10, 3, 1], { step: 1, groups: g([2, 37], [1, 36]) });
  check([100, 10, 3, 5], { step: 5, groups: g([1, 40], [2, 35]) });
  check([100, 10, 3, 10], { step: 10, groups: g([2, 40], [1, 30]) });
});

test('a large group (AE2)', () => {
  check([412.3, 15, 20, 1], { step: 1, groups: g([15, 24], [5, 23]) });
  check([412.3, 15, 20, 5], { step: 5, groups: g([15, 25], [5, 20]) });
  check([412.3, 15, 20, 10], { step: 10, groups: g([8, 30], [12, 20]) });
});

test('a bill with cents in the tip (AE3)', () => {
  check([87.4, 15, 4, 1], { step: 1, groups: g([1, 26], [3, 25]) });
  check([87.4, 15, 4, 5], { step: 5, groups: g([1, 30], [3, 25]) });
  check([87.4, 15, 4, 10], { step: 10, groups: g([3, 30], [1, 20]) });
});

test('an amount that is already a multiple of the step adds nothing (AE4)', () => {
  check([100, 0, 4, 5], { step: 5, groups: g([4, 25]) });
});

test('a sub-cent amount does not add a step (AE5)', () => {
  check([1.82, 10, 1, 1], { step: 1, groups: g([1, 2]) });
});

test('half a cent rounds up (AE6)', () => {
  check([4.55, 10, 1, 1], { step: 1, groups: g([1, 6]) });
});

test('tip arithmetic is exact (AE14)', () => {
  check([0.75, 34, 1, 1], { step: 1, groups: g([1, 2]) });
  check([2.15, 10, 1, 1], { step: 1, groups: g([1, 3]) });
});

test('fewer steps than people (AE7)', () => {
  check([10, 0, 3, 10], { step: 10, groups: g([1, 10], [2, 0]) });
});

test('a zero bill gives one group of zeros (AE8)', () => {
  for (const step of [1, 5, 10]) check([0, 10, 3, step], { step, groups: g([3, 0]) });
});

test('rejects any step other than 1, 5 or 10 (AE13)', () => {
  for (const step of [2, 0, '5', undefined, 0.5]) {
    assert.throws(() => split(100, 10, 3, step), { name: 'RangeError', message: 'step must be 1, 5 or 10' });
  }
});

test('rejects finer input than cents (AE15)', () => {
  assert.throws(() => split(4.545, 10, 1, 1), RangeError);
  assert.throws(() => split(100, 10.005, 1, 1), RangeError);
});

test('exact at the limits, rejects beyond them (AE16)', () => {
  const result = split(100000000, 1000, 10000, 10);
  assert.equal(result.groups.reduce((sum, x) => sum + x.people, 0), 10000);
  assert.ok(result.groups.every((x) => x.amount % 10 === 0));
  const cash = result.groups.reduce((sum, x) => sum + x.people * x.amount * 100, 0);
  assert.ok(cash >= 110000000000 && cash < 110000000000 + 1000);
  assert.throws(() => split(100000000.01, 0, 1, 1), RangeError);
  assert.throws(() => split(1, 1000.01, 1, 1), RangeError);
  assert.throws(() => split(1, 0, 10001, 1), RangeError);
  assert.throws(() => split(Infinity, 0, 1, 1), RangeError);
});

test('keeps splitBill messages for the existing checks', () => {
  const cases = [
    [{ total: -1, tipPercent: 10, people: 2 }, 'total must be a non-negative number'],
    [{ total: 100, tipPercent: -1, people: 2 }, 'tipPercent must be a non-negative number'],
    [{ total: 100, tipPercent: 10, people: 0 }, 'people must be a whole number of at least 1'],
    [{ total: 100, tipPercent: 10, people: 2.5 }, 'people must be a whole number of at least 1'],
    [{ total: NaN, tipPercent: 10, people: 2 }, 'total must be a non-negative number'],
  ];
  for (const [input, message] of cases) {
    assert.throws(() => cashSplit({ ...input, step: 1 }), { name: 'RangeError', message });
    assert.throws(() => splitBill(input), { name: 'RangeError', message });
  }
});

test('values at the limits pass', () => {
  for (const [total, tip] of [[0.01, 0], [99999999.99, 0], [100, 0.01], [100, 1000]]) {
    assert.doesNotThrow(() => split(total, tip, 1, 1));
  }
});

test('the same inputs give the same split (AE17)', () => {
  assert.deepEqual(split(100, 10, 3, 5), split(100, 10, 3, 5));
});

test('invariants hold across bills, tips, group sizes and steps (R7)', () => {
  const bills = [0, 1, 2, 5, 99, 100, 101, 499, 500, 501, 999, 1000, 1001, 1999, 2000, 8740, 41230, 999999, 9999999999];
  for (let c = 3; c < 2000; c += c < 200 ? 7 : 61) bills.push(c);
  const tips = [0, 1, 1000, 1250, 1500, 1800, 3333, 3400, 10000, 100000];
  const crowd = [...Array.from({ length: 12 }, (_, i) => i + 1), 20, 99, 10000];
  for (const cents of bills) {
    for (const tipH of tips) {
      const owed = (BigInt(cents) * BigInt(10000 + tipH) + 5000n) / 10000n;
      for (const people of crowd) {
        for (const step of [1, 5, 10]) {
          const result = split(cents / 100, tipH / 100, people, step);
          const label = `${cents} ${tipH} ${people} ${step}`;
          assert.equal(result.step, step, label);
          assert.ok(result.groups.length >= 1 && result.groups.length <= 2, label);
          assert.equal(result.groups.reduce((s, x) => s + x.people, 0), people, label);
          for (const x of result.groups) {
            assert.ok(x.people > 0 && x.amount >= 0 && x.amount % step === 0, label);
          }
          if (result.groups.length === 2) assert.equal(result.groups[0].amount, result.groups[1].amount + step, label);
          const cash = result.groups.reduce((s, x) => s + BigInt(x.people) * BigInt(x.amount) * 100n, 0n);
          assert.ok(cash >= owed && cash < owed + BigInt(step) * 100n, label);
        }
      }
    }
  }
});
