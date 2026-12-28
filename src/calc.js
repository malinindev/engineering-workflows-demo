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

// Rounds the share of a split up to a whole number; extraTip is what that adds to the tip.
// The 1e-9 keeps float noise on a whole share (9.000000000000002) from rounding up to the next number.
export function roundUpShare({ grandTotal, perPerson }, people) {
  const roundedPerPerson = Math.ceil(perPerson - 1e-9);
  const extraTip = Math.max(0, roundedPerPerson * people - grandTotal);
  return { roundedPerPerson, extraTip };
}
