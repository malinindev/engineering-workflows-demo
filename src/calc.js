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

// First line of the result: "Bill 100 + 10% tip, split 2 ways" ("1 way" for one person).
export function summaryLine({ total, tipPercent, people }) {
  return `Bill ${total} + ${tipPercent}% tip, split ${people} ${people === 1 ? 'way' : 'ways'}`;
}

// Label for the per-person amount: names the head count.
export function perPersonLabel(people) {
  return people === 1 ? 'The only person pays' : `Each of ${people} people pays`;
}

// Reads a form field as a number. An empty or unparseable entry (the browser reports it as
// validity.badInput and an empty value) becomes NaN so splitBill rejects it instead of seeing 0.
export function readNumber(el) {
  return el.value === '' || el.validity?.badInput ? NaN : Number(el.value);
}
