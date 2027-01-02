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

// Money as plain digits with two decimals, also for amounts where toFixed switches to exponent form.
function formatMoney(amount) {
  if (!Number.isFinite(amount) || amount < 1e21) return amount.toFixed(2);
  return `${BigInt(amount)}.00`;
}

// The text of a split for a file: five lines, each ending with a line break.
export function splitText({ total, tipPercent, people }, { grandTotal, perPerson }) {
  return [
    `Bill: ${formatMoney(total)}`,
    `Tip: ${tipPercent}%`,
    `Total with tip: ${formatMoney(grandTotal)}`,
    `People: ${people}`,
    `Each person pays: ${formatMoney(perPerson)}`,
    '',
  ].join('\n');
}

// The file name of a split: split-YYYY-MM-DD.txt, from the local calendar date.
export function splitFileName(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `split-${date.getFullYear()}-${month}-${day}.txt`;
}
