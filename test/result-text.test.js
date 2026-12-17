import { test } from 'node:test';
import assert from 'node:assert/strict';
import { linesToText } from '../public/result-text.js';

test('joins result lines with newlines', () => {
  assert.equal(
    linesToText(['Tip: 10', 'Total with tip: 110', 'Each person pays: 55']),
    'Tip: 10\nTotal with tip: 110\nEach person pays: 55',
  );
});

test('empty list gives empty string', () => {
  assert.equal(linesToText([]), '');
});

test('no trailing newline', () => {
  assert.ok(!linesToText(['a', 'b']).endsWith('\n'));
});
