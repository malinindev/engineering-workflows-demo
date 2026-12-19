// Splits a bill: the tip is a percentage of the total, and the total with tip is split into cent shares.
// With roundUp, each share is rounded up to a whole unit and the surplus is reported as extra.
export function splitBill({ total, tipPercent, people, roundUp = false }) {
  if (!(total >= 0)) throw new RangeError('total must be a non-negative number');
  if (!(tipPercent >= 0)) throw new RangeError('tipPercent must be a non-negative number');
  if (!Number.isInteger(people) || people < 1) throw new RangeError('people must be a whole number of at least 1');

  const tip = total * (tipPercent / 100);
  const grandTotal = total + tip;
  const perPerson = grandTotal / people;

  const grandTotalCents = Math.round(grandTotal * 100);
  const baseCents = Math.floor(grandTotalCents / people);
  const leftoverCents = grandTotalCents - baseCents * people;
  const shareCents = Array.from({ length: people }, (_, index) => baseCents + (index < leftoverCents ? 1 : 0));
  const paidCents = roundUp ? shareCents.map((cents) => Math.ceil(cents / 100) * 100) : shareCents;

  const shares = paidCents.map((cents) => cents / 100);
  const extraCents = paidCents.reduce((sum, cents) => sum + cents, 0) - grandTotalCents;
  return { tip, grandTotal, perPerson, shares, extra: extraCents / 100 };
}
