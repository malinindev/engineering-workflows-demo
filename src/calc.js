// Splits a bill: the tip is a percentage of the total, and everyone pays an equal share.
export function splitBill({ total, tipPercent, people }) {
  if (!(total >= 0)) throw new RangeError('total must be a non-negative number');
  if (!(tipPercent >= 0)) throw new RangeError('tipPercent must be a non-negative number');
  if (!Number.isInteger(people) || people < 1) throw new RangeError('people must be a whole number of at least 1');

  const tip = total * (tipPercent / 100);
  const grandTotal = total + tip;
  const perPerson = grandTotal / people;
  return { tip, grandTotal, perPerson };
}

const AMOUNT_PATTERN = /^\d+(\.\d+)?$/;
// A row ending in `,<digits>,<digits>` with no space after the last comma is a comma-decimal amount such
// as `Tea,1,5`, `Tea, 1,5` or `Refund, -1,5`; `Dinner combo, 2, 18` and `Dinner combo, 2,18.50` are named items.
const COMMA_DECIMAL_ROW_PATTERN = /,\s*-?\d+,\d+$/;

// Exact, in whole cents, rounding a third fraction digit of 5 or more up; null beyond the safe integer range.
function toCents(amountText) {
  const [whole, fraction = ''] = amountText.split('.');
  const [tens = '0', units = '0', thirdDigit = '0'] = fraction;
  const cents = BigInt(whole) * 100n + BigInt(tens + units) + (Number(thirdDigit) >= 5 ? 1n : 0n);
  return cents <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(cents) : null;
}

// Reads a bill CSV (header `item,amount`): returns the valid items with amounts in whole cents,
// the skipped rows (1-based line number and text) and the total in whole cents.
export function parseBillCsv(text) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/);
  const items = [];
  const skipped = [];
  let headerSeen = false;
  let totalCents = 0;

  lines.forEach((line, index) => {
    const row = line.trim();
    if (row === '') return;
    if (!headerSeen) {
      headerSeen = true;
      return;
    }
    const lastComma = row.lastIndexOf(',');
    const name = lastComma === -1 ? '' : row.slice(0, lastComma).trim();
    const amountText = lastComma === -1 ? '' : row.slice(lastComma + 1).trim();
    const amountCents = AMOUNT_PATTERN.test(amountText) && !COMMA_DECIMAL_ROW_PATTERN.test(row) ? toCents(amountText) : null;
    if (amountCents === null || totalCents + amountCents > Number.MAX_SAFE_INTEGER) {
      skipped.push({ line: index + 1, text: row });
      return;
    }
    items.push({ name, amountCents });
    totalCents += amountCents;
  });

  return { items, skipped, totalCents };
}
