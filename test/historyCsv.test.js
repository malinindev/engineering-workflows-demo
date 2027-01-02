import assert from 'node:assert/strict';
import { test } from 'node:test';
import { historyToCsv } from '../src/historyCsv.js';

const BOM = '\uFEFF';

function bill(overrides = {}) {
  return {
    id: 'x',
    number: 1,
    name: 'Dinner',
    savedAt: new Date(2026, 11, 22, 12).toISOString(),
    total: 100,
    tipPercent: 10,
    people: 2,
    grandTotal: 110,
    perPerson: 55,
    ...overrides,
  };
}

// RFC 4180: quoted cells may hold commas, doubled quotes and line breaks.
function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else quoted = false;
    } else if (char === '"') quoted = true;
    else if (char === ',') {
      row.push(cell);
      cell = '';
    } else if (char === '\r' && text[index + 1] === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      index += 1;
    } else cell += char;
  }
  return rows;
}

// What a spreadsheet shows for a cell of the form ="text" or ="a"&CHAR(10)&"b".
function textLiteralValue(cell) {
  const match = cell.match(/^=("(?:[^"]|"")*"(?:&CHAR\(\d+\)&"(?:[^"]|"")*")*)$/);
  assert.ok(match, `not a text-literal formula: ${cell}`);
  return match[1]
    .split(/&CHAR\((\d+)\)&/)
    .map((part, index) => (index % 2 === 1 ? String.fromCharCode(Number(part)) : part.slice(1, -1).replaceAll('""', '"')))
    .join('');
}

const nameOf = (row) => textLiteralValue(row[0]);

test('an empty history is the byte order mark and the header', () => {
  assert.equal(
    historyToCsv([]),
    `${BOM}Name,Date,Bill total,Tip %,People,Total with tip,Each person pays\r\n`,
  );
});

test('one bill is one row with the date, money with two decimals and CRLF', () => {
  const csv = historyToCsv([bill()]);
  assert.ok(csv.startsWith(BOM));
  assert.ok(csv.endsWith('\r\n'));
  assert.equal(csv.split('\r\n').length, 3);
  const [, row] = parseCsv(csv.slice(1));
  assert.equal(nameOf(row), 'Dinner');
  assert.deepEqual(row.slice(1), ['2026-12-22', '100.00', '10', '2', '110.00', '55.00']);
});

test('keeps the order of the bills given, newest first', () => {
  const rows = parseCsv(historyToCsv([bill({ name: 'New' }), bill({ name: 'Old' })]).slice(1));
  assert.deepEqual(rows.slice(1).map(nameOf), ['New', 'Old']);
});

test('names with commas and quotes stay one cell', () => {
  const names = ['Smith, John', 'Say "hi"'];
  const rows = parseCsv(historyToCsv(names.map((name) => bill({ name }))).slice(1));
  assert.deepEqual(rows.slice(1).map(nameOf), names);
  assert.ok(rows.every((row) => row.length === 7));
});

test('names a spreadsheet would change are written as text literals', () => {
  const names = ['=1+1', '+44 7700', '@home', '-5 off', '007', '1/2', '=HYPERLINK("x","y")'];
  const rows = parseCsv(historyToCsv(names.map((name) => bill({ name }))).slice(1));
  assert.deepEqual(rows.slice(1).map(nameOf), names);
  assert.ok(rows.slice(1).every((row) => row[0].startsWith('="')));
});

test('keeps line breaks inside the cell and the rows after it in place', () => {
  const names = ['two\nlines', 'win\r\ndows', 'after'];
  const rows = parseCsv(historyToCsv(names.map((name) => bill({ name }))).slice(1));
  assert.equal(rows.length, 4);
  assert.deepEqual(rows.slice(1).map(nameOf), names);
  assert.ok(rows.every((row) => row.length === 7));
});
