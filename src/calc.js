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

const twoDecimals = new Intl.NumberFormat('en-US', { useGrouping: false, minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Money with two decimals, rounded from the decimal the page shows; toFixed stays for amounts Intl would write differently.
function formatMoney(amount) {
  if (!Number.isFinite(amount) || amount >= 1e21) return amount.toFixed(2);
  return twoDecimals.format(String(amount));
}

// The CSV text of a split: a header and one line, each ending with a line break.
export function splitCsv({ total, tipPercent, people }, { perPerson }) {
  return ['Bill total,Tip %,People,Each pays', `${formatMoney(total)},${tipPercent},${people},${formatMoney(perPerson)}`, ''].join('\n');
}
