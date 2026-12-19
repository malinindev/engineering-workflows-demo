// Splits a bill: the tip is a percentage of the total, and everyone pays an equal share.
export function splitBill({ total, tipPercent, people }) {
  if (!(total >= 0)) throw new RangeError('total must be a non-negative number');
  if (!(tipPercent >= 0)) throw new RangeError('tipPercent must be a non-negative number');
  if (!Number.isInteger(people) || people < 1) throw new RangeError('people must be a whole number of at least 1');

  const tip = total * (tipPercent / 100);
  const grandTotal = total + tip;
  const perPerson = grandTotal / people;

  const totalCents = Math.round(grandTotal * 100);
  const baseCents = Math.floor(totalCents / people);
  const extraCents = totalCents % people;
  const shares = Array.from({ length: people }, (_, index) => (baseCents + (index < extraCents ? 1 : 0)) / 100);
  return { tip, grandTotal, perPerson, shares };
}
