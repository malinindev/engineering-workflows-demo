import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatCashSplit } from '../public/cash-format.js';

const g = (...pairs) => pairs.map(([people, amount]) => ({ people, amount }));

test('two groups are joined in the order given', () => {
  assert.equal(
    formatCashSplit({ step: 5, groups: g([1, 40], [2, 35]) }),
    'Pay in cash, in steps of 5: 1 person pays 40.00, 2 people pay 35.00',
  );
});

test('a single group', () => {
  assert.equal(formatCashSplit({ step: 5, groups: g([4, 25]) }), 'Pay in cash, in steps of 5: 4 people pay 25.00');
});

test('zero amounts show two decimals', () => {
  assert.equal(
    formatCashSplit({ step: 10, groups: g([1, 10], [2, 0]) }),
    'Pay in cash, in steps of 10: 1 person pays 10.00, 2 people pay 0.00',
  );
});

test('a single person reads in the singular', () => {
  assert.equal(formatCashSplit({ step: 1, groups: g([1, 2]) }), 'Pay in cash, in steps of 1: 1 person pays 2.00');
});

test('plural first group, singular second', () => {
  assert.equal(
    formatCashSplit({ step: 1, groups: g([2, 37], [1, 36]) }),
    'Pay in cash, in steps of 1: 2 people pay 37.00, 1 person pays 36.00',
  );
});

test('the largest amount has no exponent or separator', () => {
  assert.equal(formatCashSplit({ step: 1, groups: g([1, 1100000000]) }), 'Pay in cash, in steps of 1: 1 person pays 1100000000.00');
});

test('the formatter does not reorder groups', () => {
  assert.equal(
    formatCashSplit({ step: 1, groups: g([1, 36], [2, 37]) }),
    'Pay in cash, in steps of 1: 1 person pays 36.00, 2 people pay 37.00',
  );
});
