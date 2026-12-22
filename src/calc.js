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

// Money as text with two decimals and a dot.
export function formatMoney(amount) {
  // toFixed switches to an exponent from 1e21; such numbers are whole.
  if (Number.isFinite(amount) && Math.abs(amount) >= 1e21) return `${BigInt(amount)}.00`;
  return amount.toFixed(2);
}
