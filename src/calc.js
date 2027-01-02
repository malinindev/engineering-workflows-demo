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

export const quickTips = [5, 10, 15];

// Returns the quick tip that the tip field's text equals as a number, or undefined.
export function matchQuickTip(tipText) {
  if (tipText.trim() === '') return undefined;
  return quickTips.find((quickTip) => quickTip === Number(tipText));
}
