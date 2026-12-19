import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { parseBillCsv, splitBill } from '../src/calc.js';

test('adds the tip and splits evenly', () => {
  assert.deepEqual(splitBill({ total: 100, tipPercent: 10, people: 2 }), { tip: 10, grandTotal: 110, perPerson: 55 });
});

test('rejects zero people', () => {
  assert.throws(() => splitBill({ total: 100, tipPercent: 10, people: 0 }), RangeError);
});

test('parses the bill fixture into three items and 40.40', () => {
  const bill = parseBillCsv(readFileSync(new URL('./fixtures/bill.csv', import.meta.url), 'utf8'));
  assert.deepEqual(bill.items, [
    { name: 'Pizza', amountCents: 2450 },
    { name: 'Salad', amountCents: 990 },
    { name: 'Lemonade', amountCents: 600 },
  ]);
  assert.deepEqual(bill.skipped, []);
  assert.equal(bill.totalCents, 4040);
});

test('skips a non-number amount and names its line', () => {
  const bill = parseBillCsv('item,amount\nPizza,24.50\nCake,abc\nTea,3.00\n');
  assert.deepEqual(bill.items.map((item) => item.name), ['Pizza', 'Tea']);
  assert.deepEqual(bill.skipped, [{ line: 3, text: 'Cake,abc' }]);
  assert.equal(bill.totalCents, 2750);
});

test('all-invalid, header-only and empty input give no items and a zero total', () => {
  for (const text of ['item,amount\nCake,abc\nTea,', 'item,amount', '', '\n\n']) {
    const bill = parseBillCsv(text);
    assert.deepEqual(bill.items, []);
    assert.equal(bill.totalCents, 0);
  }
  assert.equal(parseBillCsv('item,amount\nCake,abc').skipped.length, 1);
});

test('tolerates a BOM, CRLF, blank lines and whitespace', () => {
  const bill = parseBillCsv('\uFEFFitem,amount\r\n\r\n  Pizza , 12.5 \r\n\r\nTea,3\r\n');
  assert.deepEqual(bill.items, [
    { name: 'Pizza', amountCents: 1250 },
    { name: 'Tea', amountCents: 300 },
  ]);
  assert.deepEqual(bill.skipped, []);
});

test('skips negative amounts', () => {
  const bill = parseBillCsv('item,amount\nRefund,-5.00\nCake,2');
  assert.deepEqual(bill.items, [{ name: 'Cake', amountCents: 200 }]);
  assert.deepEqual(bill.skipped, [{ line: 2, text: 'Refund,-5.00' }]);
});

test('takes the text after the last comma as the amount, whatever the spaces', () => {
  const bill = parseBillCsv('item,amount\nTea,1,5\nRefund,-1,5\nRioja, 2019,45\nRioja,2019,45\nWater,2.00');
  assert.deepEqual(bill.items, [
    { name: 'Tea,1', amountCents: 500 },
    { name: 'Refund,-1', amountCents: 500 },
    { name: 'Rioja, 2019', amountCents: 4500 },
    { name: 'Rioja,2019', amountCents: 4500 },
    { name: 'Water', amountCents: 200 },
  ]);
  assert.deepEqual(bill.skipped, []);
  assert.equal(bill.totalCents, 500 + 500 + 4500 + 4500 + 200);
});

test('keeps an item name that contains a comma', () => {
  const bill = parseBillCsv('item,amount\nPasta, large,11.00');
  assert.deepEqual(bill.items, [{ name: 'Pasta, large', amountCents: 1100 }]);
});

test('keeps a name ending in a number before a decimal amount', () => {
  const bill = parseBillCsv('item,amount\nDinner combo, 2,18.50');
  assert.deepEqual(bill.items, [{ name: 'Dinner combo, 2', amountCents: 1850 }]);
  assert.deepEqual(bill.skipped, []);
});

test('keeps a name ending in a number before a whole-number amount', () => {
  const bill = parseBillCsv('item,amount\nDinner combo, 2, 18\nWater,2.00');
  assert.deepEqual(bill.items, [
    { name: 'Dinner combo, 2', amountCents: 1800 },
    { name: 'Water', amountCents: 200 },
  ]);
  assert.deepEqual(bill.skipped, []);
  assert.equal(bill.totalCents, 2000);
});

test('keeps cents exact up to the safe range and skips amounts beyond it', () => {
  const bill = parseBillCsv('item,amount\nbig,90071992547409.90\nover,90071992547409.92\nhuge,100000000000000.01\nlast,0.01\nno room,0.01\nrounds,0.005');
  assert.deepEqual(bill.items.map((item) => item.name), ['big', 'last']);
  assert.deepEqual(bill.skipped.map((row) => row.line), [3, 4, 6, 7]);
  assert.equal(bill.totalCents, 9007199254740991);
  assert.equal(parseBillCsv('item,amount\nrounds,0.005\nless,0.004').totalCents, 1);
});

test('sums in whole cents without float drift', () => {
  const bill = parseBillCsv('item,amount\na,0.10\nb,0.20\nc,0.70\nd,1.15');
  assert.equal(bill.totalCents, 215);
});
