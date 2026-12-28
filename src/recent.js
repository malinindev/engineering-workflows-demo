const MAX_RECENT = 3;

// Rounds to cents with a half cent up. The relative slack absorbs the float error of the calculation,
// so 1.005 and 5.864999999999999 both count as a half cent.
export function formatMoney(amount) {
  const roundedCents = Math.abs(amount) < 1e9
    ? BigInt(Math.floor(amount * 100 + 0.5 + Math.abs(amount * 100) * 1e-12))
    : BigInt(Math.round(amount)) * 100n;
  const digits = roundedCents.toString().padStart(3, '0');
  return `${digits.slice(0, -2)}.${digits.slice(-2)}`;
}

// Adds a finished calculation on top of the list: a new list of at most three entries.
// A result that is not a finite number is not recorded.
export function addRecentCalculation(list, { total, tipPercent, people }, { tip, grandTotal, perPerson }) {
  if (![tip, grandTotal, perPerson].every(Number.isFinite)) return list;
  return [{ total, tipPercent, people, tip, perPerson }, ...list].slice(0, MAX_RECENT);
}

export function recentEntryText({ total, tipPercent, people, tip, perPerson }) {
  const peopleText = people === 1 ? '1 person' : `${people} people`;
  return `Bill ${formatMoney(total)}, tip ${tipPercent}% (${formatMoney(tip)}), ${peopleText}, ${formatMoney(perPerson)} each`;
}
