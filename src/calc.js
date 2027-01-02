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

const AMOUNT_PATTERN = /^(\d+(\.\d+)?|\.\d+)$/;

// Sums decimal strings exactly (as scaled integers), then rounds the sum half up to whole cents.
function sumInCents(amountTexts) {
  const scale = Math.max(2, ...amountTexts.map((text) => (text.split('.')[1] ?? '').length));
  const scaledSum = amountTexts.reduce((sum, text) => {
    const [whole, fraction = ''] = text.split('.');
    return sum + BigInt(whole + fraction.padEnd(scale, '0'));
  }, 0n);
  const divisor = 10n ** BigInt(scale - 2);
  return (scaledSum + divisor / 2n) / divisor;
}

// Parses a bill CSV (header `item,amount`, then `name,amount` lines) into items and their total.
// Sums exactly, then rounds to whole cents, so the total does not drift. Throws an Error naming the offending line.
export function parseBillCsv(text) {
  const lines = text.split(/\r?\n/);
  if (lines[0] !== 'item,amount') {
    throw new Error(`Line 1: expected the header "item,amount", got "${lines[0]}"`);
  }

  const items = [];
  const amountTexts = [];
  lines.forEach((line, index) => {
    if (index === 0 || line.trim() === '') return;
    const parts = line.split(',');
    const name = parts[0].trim();
    const amountText = parts.length === 2 ? parts[1].trim() : '';
    if (parts.length !== 2 || name === '' || !AMOUNT_PATTERN.test(amountText) || !Number.isFinite(Number(amountText))) {
      throw new Error(`Line ${index + 1}: expected "name,amount", got "${line}"`);
    }
    amountTexts.push(amountText);
    items.push({ name, amount: Number(sumInCents([amountText])) / 100 });
  });

  if (items.length === 0) throw new Error('No items: the file has a header but no lines');
  const total = Number(sumInCents(amountTexts)) / 100;
  if (!Number.isFinite(total)) throw new Error('The total is too large');
  return { items, total };
}
