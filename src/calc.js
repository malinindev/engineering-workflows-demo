// Splits a bill: the tip is a percentage of the total, and the total with tip is split into cent shares.
// With roundUp, each share is rounded up to a whole unit and the surplus is reported as extra.
const MAX_PEOPLE = 1000;

export function splitBill({ total, tipPercent, people, roundUp = false }) {
  if (!(total >= 0)) throw new RangeError('total must be a non-negative number');
  if (!(tipPercent >= 0)) throw new RangeError('tipPercent must be a non-negative number');
  if (!Number.isInteger(people) || people < 1) throw new RangeError('people must be a whole number of at least 1');
  if (people > MAX_PEOPLE) throw new RangeError(`people must be at most ${MAX_PEOPLE}`);

  const grandTotalCents = Math.round((total + total * (tipPercent / 100)) * 100);
  const tip = (grandTotalCents - Math.round(total * 100)) / 100;
  const grandTotal = grandTotalCents / 100;
  const perPerson = grandTotal / people;
  const baseCents = Math.floor(grandTotalCents / people);
  const leftoverCents = grandTotalCents - baseCents * people;
  const shareCents = Array.from({ length: people }, (_, index) => baseCents + (index < leftoverCents ? 1 : 0));
  const paidCents = roundUp ? shareCents.map((cents) => Math.ceil(cents / 100) * 100) : shareCents;

  const shares = paidCents.map((cents) => cents / 100);
  const extraCents = paidCents.reduce((sum, cents) => sum + cents, 0) - grandTotalCents;
  return { tip, grandTotal, perPerson, shares, extra: extraCents / 100 };
}

export function formatMoneyInput(text) {
  const amount = Number(text);
  if (text.trim() === '' || !Number.isFinite(amount)) return text;
  return amount.toFixed(2);
}
