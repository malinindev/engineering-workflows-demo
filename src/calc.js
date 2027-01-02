// Splits a bill in whole cents: the tip is a percentage of the bill, added before splitting.
// Returns tip, total and shares as integer cents; leftover cents go one each to the first people.
export function splitBill({ total, tipPercent, people }) {
  if (!(total >= 0)) throw new RangeError('total must be a non-negative number');
  if (!(tipPercent >= 0)) throw new RangeError('tipPercent must be a non-negative number');
  if (!Number.isInteger(people) || people < 1) throw new RangeError('people must be a whole number of at least 1');

  const billCents = Math.round(total * 100);
  const tip = Math.round((billCents * tipPercent) / 100);
  const totalWithTip = billCents + tip;
  const baseShare = Math.floor(totalWithTip / people);
  const leftover = totalWithTip - baseShare * people;
  const shares = Array.from({ length: people }, (_, index) => baseShare + (index < leftover ? 1 : 0));
  return { tip, total: totalWithTip, shares };
}
