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

const CENTS_LIMIT = 10n ** 14n; // 1e12 in cents

// Rounds num / den to the nearest whole number, halves up (both non-negative).
function divideRoundHalfUp(num, den) {
  return (2n * num + den) / (2n * den);
}

function formatCents(cents) {
  const digits = cents.toString().padStart(3, '0');
  return `${digits.slice(0, -2)}.${digits.slice(-2)}`;
}

// The one line to copy for a result, with money rounded to the cent. Returns null when an amount
// is not finite or the total with tip is 1e12 or more, so a misleading line is never offered.
export function formatSplitLine({ total, tipPercent, people }) {
  splitBill({ total, tipPercent, people });
  if (!Number.isFinite(total) || !Number.isFinite(tipPercent) || total >= 1e12) return null;

  const billCents = BigInt(Math.round(total * 100));
  const percent = BigInt(Math.round(tipPercent));
  const totalScaled = billCents * (100n + percent);
  if (totalScaled >= CENTS_LIMIT * 100n) return null;

  const tipCents = divideRoundHalfUp(billCents * percent, 100n);
  const grandTotalCents = divideRoundHalfUp(totalScaled, 100n);
  const perPersonCents = divideRoundHalfUp(totalScaled, 100n * BigInt(people));
  const peopleLabel = people === 1 ? '1 way' : `${people} ways`;

  return `Bill ${formatCents(billCents)} + ${tipPercent}% tip (${formatCents(tipCents)}) = ${formatCents(grandTotalCents)}, split ${peopleLabel}: ${formatCents(perPersonCents)} each`;
}
