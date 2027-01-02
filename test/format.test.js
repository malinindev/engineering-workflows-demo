import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatSplit } from '../src/format.js';

test('formatSplit writes one line per person with two decimals', () => {
  assert.equal(
    formatSplit({ shares: [33.34, 33.33, 33.33] }),
    'Person 1 pays $33.34\nPerson 2 pays $33.33\nPerson 3 pays $33.33',
  );
});

test('formatSplit pads whole amounts to two decimals', () => {
  assert.equal(formatSplit({ shares: [55, 2.5] }), 'Person 1 pays $55.00\nPerson 2 pays $2.50');
});
