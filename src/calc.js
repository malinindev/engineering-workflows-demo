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

// Shows an amount of money with two decimals, a half cent rounded up; splitBill itself keeps exact numbers.
// The cents are taken to 15 significant digits first, so that 1.275 * 100 = 127.49999999999999 counts as 127.5.
export function formatMoney(amount) {
  const cents = Math.round(Number((amount * 100).toPrecision(15)));
  return (cents / 100).toFixed(2);
}
