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

// Splits the bill by shares, so two shares pay twice as much of it as one, and the tip equally between all people.
export function splitByShares({ total, tipPercent, shares }) {
  if (!(total >= 0)) throw new RangeError('total must be a non-negative number');
  if (!(tipPercent >= 0)) throw new RangeError('tipPercent must be a non-negative number');
  if (!shares.every(share => share >= 0)) throw new RangeError('shares must be non-negative numbers');
  const sum = shares.reduce((a, b) => a + b, 0);
  if (!(sum > 0)) throw new RangeError('shares must add up to more than zero');

  const tip = total * (tipPercent / 100);
  const tipPerPerson = tip / shares.length;
  return shares.map(share => Math.round(((total * share) / sum + tipPerPerson) * 100) / 100);
}
