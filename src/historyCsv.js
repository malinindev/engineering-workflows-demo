import { formatMoney } from './calc.js';

const BYTE_ORDER_MARK = '\uFEFF';
const HEADER = ['Name', 'Date', 'Bill total', 'Tip %', 'People', 'Total with tip', 'Each person pays'];

const quoteCsvCell = (text) => `"${text.replaceAll('"', '""')}"`;

// A name as a spreadsheet text literal, so =, +, @, - and number-like names show as typed.
// A line break is written with CHAR(), so the formula stays on one valid line.
function toTextLiteralFormula(name) {
  const literal = (text) => `"${text.replaceAll('"', '""')}"`;
  const parts = name.split(/([\r\n])/);
  const formula = parts
    .map((part) => (part === '\r' || part === '\n' ? `CHAR(${part.charCodeAt(0)})` : literal(part)))
    .join('&');
  return `=${formula}`;
}

function toLocalDate(isoTime) {
  const date = new Date(isoTime);
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function toRow(bill) {
  return [
    quoteCsvCell(toTextLiteralFormula(bill.name)),
    toLocalDate(bill.savedAt),
    formatMoney(bill.total),
    String(bill.tipPercent),
    String(bill.people),
    formatMoney(bill.grandTotal),
    formatMoney(bill.perPerson),
  ].join(',');
}

// The CSV text of the bills as `src/history.js` lists them (newest first).
export function historyToCsv(bills) {
  const lines = [HEADER.join(','), ...bills.map(toRow)];
  return `${BYTE_ORDER_MARK}${lines.join('\r\n')}\r\n`;
}
