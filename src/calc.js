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

// Writes money with two decimals, rounding half up after dropping float noise, so 1.005 gives 1.01.
export function formatMoney(amount) {
  return (Math.round(Number((amount * 100).toPrecision(14))) / 100).toFixed(2);
}

// The text of split.csv: a header and one line with the inputs of a result and each person's share.
export function splitToCsv({ total, tipPercent, people, perPerson }) {
  return `Bill total,Tip %,People,Each pays\n${formatMoney(total)},${tipPercent},${people},${formatMoney(perPerson)}`;
}
