// Splits a bill: the tip is a percentage of the total. `shares` are whole cents (in dollars) that sum to the
// grand total, the first people paying one cent more when it does not divide evenly; `perPerson` is the
// unrounded `grandTotal / people`.
const maxPeople = 1000;

export function splitBill({ total, tipPercent, people }) {
  if (!(total >= 0)) throw new RangeError('total must be a non-negative number');
  if (!(tipPercent >= 0)) throw new RangeError('tipPercent must be a non-negative number');
  if (!Number.isInteger(people) || people < 1 || people > maxPeople) {
    throw new RangeError(`people must be a whole number from 1 to ${maxPeople}`);
  }

  const tip = total * (tipPercent / 100);
  const grandTotal = total + tip;
  const perPerson = grandTotal / people;

  const totalCents = Math.round(grandTotal * 100);
  const baseCents = Math.floor(totalCents / people);
  const extraCents = totalCents % people;
  const shares = Array.from({ length: people }, (_, index) => (baseCents + (index < extraCents ? 1 : 0)) / 100);
  return { tip, grandTotal, perPerson, shares };
}
