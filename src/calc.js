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
// A name ending in `, <digits>` means the row is a comma-decimal amount such as `Tea,1,5`.
const COMMA_DECIMAL_NAME_PATTERN = /,\s*\d+$/;

function toCents(amountText) {
  const [whole, fraction = ''] = amountText.split('.');
  return Number(whole) * 100 + Math.round(Number(`0.${fraction}`) * 100);
}

// Reads a bill CSV (header `item,amount`): returns the valid items with amounts in whole cents,
// the skipped rows (1-based line number and text) and the total in whole cents.
export function parseBillCsv(text) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/);
  const items = [];
  const skipped = [];
  let headerSeen = false;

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
    if (!AMOUNT_PATTERN.test(amountText) || COMMA_DECIMAL_NAME_PATTERN.test(name)) {
      skipped.push({ line: index + 1, text: row });
      return;
    }
    items.push({ name, amountCents: toCents(amountText) });
  });

  const totalCents = items.reduce((sum, item) => sum + item.amountCents, 0);
  return { items, skipped, totalCents };
}
