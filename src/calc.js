// Splits a bill: the tip is a percentage of the total, and everyone pays an equal share.
export function splitBill({ total, tipPercent, people }) {
  if (!(total >= 0)) throw new RangeError('total must be a non-negative number');
  if (!(tipPercent >= 0)) throw new RangeError('tipPercent must be a non-negative number');
  if (!Number.isInteger(people) || people < 1) throw new RangeError('people must be a whole number of at least 1');

  const tip = total * (tipPercent / 100);
  const grandTotal = total + tip;
  const perPerson = grandTotal / people;
  if (![tip, grandTotal, perPerson].every(Number.isFinite)) throw new RangeError('the amounts are too large to calculate');
  return { tip, grandTotal, perPerson };
}

const moneyFormat = new Intl.NumberFormat('en-US', {
  useGrouping: false,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: 'negative',
});

// Formats an amount of money with exactly two decimals (never exponential notation).
export function formatMoney(amount) {
  return moneyFormat.format(amount);
}

// Renders the result of splitting a bill as HTML.
export function renderResult({ tip, grandTotal, perPerson }) {
  return `<p>Tip: <strong id="tip-amount">${formatMoney(tip)}</strong></p>
      <p>Total with tip: <strong id="grand-total">${formatMoney(grandTotal)}</strong></p>
      <p>Each person pays: <strong id="per-person">${formatMoney(perPerson)}</strong></p>`;
}
