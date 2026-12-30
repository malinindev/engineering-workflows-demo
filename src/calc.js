// Reads a typed amount: a comma or a dot before at most two digits of cents, and no text is 0.
export function parseTotal(text) {
  const amount = text.trim();
  if (amount === '') return 0;
  if (!/^(\d+([.,]\d{0,2})?|[.,]\d{1,2})$/.test(amount)) throw new RangeError('total must be an amount such as 12.50 or 12,50');
  return Number(amount.replace(',', '.'));
}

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
