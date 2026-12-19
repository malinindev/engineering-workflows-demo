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

const fixture = () => readFileSync(new URL('./fixtures/bill.csv', import.meta.url), 'utf8');

test('parses the fixture bill', () => {
  const { items, total } = parseBillCsv(fixture());
  assert.deepEqual(items, [
    { name: 'Pizza', amount: 24.5 },
    { name: 'Salad', amount: 9.9 },
    { name: 'Lemonade', amount: 6 },
  ]);
  assert.equal(total.toFixed(2), '40.40');
  assert.equal(total, 40.4);
});

test('accepts CRLF, blank lines and spaces like the clean file', () => {
  const messy = 'item,amount\r\n\r\n  Pizza , 24.50 \r\nSalad,9.90\r\n\r\nLemonade,6.00\r\n\r\n';
  assert.deepEqual(parseBillCsv(messy), parseBillCsv(fixture()));
});

test('does not drift when summing floats', () => {
  assert.equal(parseBillCsv('item,amount\na,0.1\nb,0.2\nc,0.3').total, 0.6);
});

const rejects = (text, message) => assert.throws(() => parseBillCsv(text), { message });

test('rejects a wrong or missing header naming line 1', () => {
  rejects('name,price\nPizza,24', /^Line 1: .*name,price/);
  rejects('Pizza,24', /^Line 1: .*Pizza,24/);
});

test('rejects bad lines naming the 1-based line and its text', () => {
  rejects('item,amount\nPizza;24', /^Line 2: .*Pizza;24/);
  rejects('item,amount\nA,1\n\nPizza,1,2', /^Line 4: .*Pizza,1,2/);
  rejects('item,amount\n,5', /^Line 2: .*,5/);
  rejects('item,amount\nPizza,-3', /^Line 2: .*Pizza,-3/);
  rejects('item,amount\nPizza,abc', /^Line 2: .*Pizza,abc/);
  rejects('item,amount\nPizza,', /^Line 2: .*Pizza,/);
  rejects('item,amount\nPizza,NaN', /^Line 2/);
  rejects('item,amount\nPizza,Infinity', /^Line 2/);
});

test('rejects a file with no items', () => {
  rejects('item,amount\n', /^No items/);
  rejects('item,amount', /^No items/);
  rejects('', /^Line 1/);
});

test('rejects a header with surrounding whitespace', () => {
  rejects('item,amount \nTea,2', /^Line 1/);
  rejects(' item,amount\nTea,2', /^Line 1/);
});

test('sums exactly before rounding to cents', () => {
  assert.equal(parseBillCsv('item,amount\nTea,1.255\nTea,1.255').total, 2.51);
  assert.equal(parseBillCsv('item,amount\na,1.255\nb,2.385').total, 3.64);
  assert.equal(parseBillCsv('item,amount\na,0.005').total, 0.01);
  assert.equal(parseBillCsv('item,amount\na,0.004').total, 0);
  assert.equal(parseBillCsv('item,amount\na,0.50').total, 0.5);
});

test('rejects amounts too large to be finite', () => {
  rejects(`item,amount\nTea,${'9'.repeat(310)}`, /^Line 2/);
  rejects(`item,amount\nTea,${'9'.repeat(308)}\nTea,${'9'.repeat(308)}`, /^The total is too large/);
});

test('rounds each item half up exactly, so a single item matches its total', () => {
  for (const [text, cents] of [['1.005', 1.01], ['2.675', 2.68], ['1.255', 1.26], ['2.385', 2.39], ['3', 3], ['0.1', 0.1]]) {
    const { items, total } = parseBillCsv(`item,amount\na,${text}\n`);
    assert.equal(items[0].amount, cents, text);
    assert.equal(total, cents, text);
  }
});

test('accepts a decimal amount without a digit before the point', () => {
  assert.deepEqual(parseBillCsv('item,amount\nSauce,.50'), { items: [{ name: 'Sauce', amount: 0.5 }], total: 0.5 });
  assert.equal(parseBillCsv('item,amount\na,.5\nb,.255\nc,2').total, 2.76);
  assert.equal(parseBillCsv('item,amount\na,.005').total, 0.01);
  assert.equal(parseBillCsv('item,amount\na,.0').total, 0);
});

test('rejects amounts that are not plain non-negative decimals', () => {
  for (const text of ['.', '1.', '-.5', '+.5', '..5', '.5.', '1e2', '.5e1', '0x10', '1 2', '1,5']) {
    rejects(`item,amount\nTea,${text}`, /^Line 2/);
  }
});
