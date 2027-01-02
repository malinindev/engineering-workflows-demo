// Splits a bill: the tip is a percentage of the total, and everyone pays an equal share.
export function splitBill({ total, tipPercent, people, roundUp = false }) {
  if (!(total >= 0)) throw new RangeError('total must be a non-negative number');
  if (!(tipPercent >= 0)) throw new RangeError('tipPercent must be a non-negative number');
  if (!Number.isInteger(people) || people < 1) throw new RangeError('people must be a whole number of at least 1');

  const tip = total * (tipPercent / 100);
  let grandTotal = total + tip;
  let perPerson = grandTotal / people;
  if (roundUp) {
    // Round to cents first so 55.004 or float noise does not jump to the next whole number.
    // toPrecision drops binary noise, so an exact half-cent (10.005) rounds up like decimal math.
    perPerson = Math.ceil(Math.round(Number((perPerson * 100).toPrecision(12))) / 100);
    grandTotal = perPerson * people;
  }
  return { tip, grandTotal, perPerson };
}
