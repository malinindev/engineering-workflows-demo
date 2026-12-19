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

// Parses a bill CSV (header `item,amount`, then `name,amount` lines) into items and their total.
// Sums in whole cents so the total does not drift. Throws an Error naming the offending line.
export function parseBillCsv(text) {
  const lines = text.split(/\r?\n/);
  if (lines[0].trim() !== 'item,amount') {
    throw new Error(`Line 1: expected the header "item,amount", got "${lines[0]}"`);
  }

  const items = [];
  let totalCents = 0;
  lines.forEach((line, index) => {
    if (index === 0 || line.trim() === '') return;
    const parts = line.split(',');
    const name = parts[0].trim();
    const amountText = parts.length === 2 ? parts[1].trim() : '';
    if (parts.length !== 2 || name === '' || !AMOUNT_PATTERN.test(amountText)) {
      throw new Error(`Line ${index + 1}: expected "name,amount", got "${line}"`);
    }
    const cents = Math.round(Number(amountText) * 100);
    totalCents += cents;
    items.push({ name, amount: cents / 100 });
  });

  if (items.length === 0) throw new Error('No items: the file has a header but no lines');
  return { items, total: totalCents / 100 };
}
