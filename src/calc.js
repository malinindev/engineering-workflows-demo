const MAX_TOTAL = 100000000;
const MAX_TIP_PERCENT = 1000;
const MAX_PEOPLE = 10000;
const CASH_STEPS = [1, 5, 10];

function checkInputs({ total, tipPercent, people }) {
  if (!(total >= 0)) throw new RangeError('total must be a non-negative number');
  if (!(tipPercent >= 0)) throw new RangeError('tipPercent must be a non-negative number');
  if (!Number.isInteger(people) || people < 1) throw new RangeError('people must be a whole number of at least 1');
}

// Returns value in hundredths when it has at most two decimals and is within max, otherwise null.
function toHundredths(value, max) {
  if (!(value <= max)) return null;
  const hundredths = Math.round(value * 100);
  return hundredths / 100 === value ? hundredths : null;
}

// Exact integer division for non-negative safe integers: [quotient, remainder].
function divmod(a, b) {
  const remainder = a % b;
  return [(a - remainder) / b, remainder];
}

// Splits a bill: the tip is a percentage of the total, and everyone pays an equal share.
export function splitBill({ total, tipPercent, people }) {
  checkInputs({ total, tipPercent, people });

  const tip = total * (tipPercent / 100);
  const grandTotal = total + tip;
  const perPerson = grandTotal / people;
  return { tip, grandTotal, perPerson };
}

// Splits a bill into whole multiples of step (1, 5 or 10) that cover it to the cent, in exact integer cents.
export function cashSplit({ total, tipPercent, people, step }) {
  checkInputs({ total, tipPercent, people });
  const cents = toHundredths(total, MAX_TOTAL);
  if (cents === null) throw new RangeError(`total must have at most two decimals and be at most ${MAX_TOTAL}`);
  const tipHundredths = toHundredths(tipPercent, MAX_TIP_PERCENT);
  if (tipHundredths === null) throw new RangeError(`tipPercent must have at most two decimals and be at most ${MAX_TIP_PERCENT}`);
  if (people > MAX_PEOPLE) throw new RangeError(`people must be at most ${MAX_PEOPLE}`);
  if (!CASH_STEPS.includes(step)) throw new RangeError('step must be 1, 5 or 10');

  // Owed cents: bill plus tip, half a cent rounding up. Largest intermediate is about 1.1e15.
  const [owed] = divmod(cents * (10000 + tipHundredths) + 5000, 10000);
  const stepCents = step * 100;
  const [units] = divmod(owed + stepCents - 1, stepCents);
  const [base, extra] = divmod(units, people);

  const groups = [
    { people: extra, amount: (base + 1) * step },
    { people: people - extra, amount: base * step },
  ].filter((group) => group.people > 0);
  return { step, groups };
}
