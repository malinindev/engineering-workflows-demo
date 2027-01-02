// Splits a bill: the tip is a percentage of the total, and the total with tip is split between
// the people, equally or by shares. The tip and the total with tip are whole cents.
class SharesError extends RangeError {}

export function isSharesError(error) {
  return error instanceof SharesError;
}

function checkPeople(people) {
  if (!Number.isInteger(people) || people < 1) throw new RangeError('people must be a whole number of at least 1');
}

function isShare(share) {
  return Number.isSafeInteger(share) && share >= 1;
}

// Reads the Shares text: null when it is empty, otherwise one whole share per person.
export function parseShares(text, people) {
  checkPeople(people);
  if (text.trim() === '') return null;

  const entries = text.split(',').map((entry) => entry.trim());
  if (!entries.every((entry) => /^\d+$/.test(entry) && isShare(Number(entry)))) {
    throw new SharesError('Each share must be a whole number of at least 1.');
  }
  if (entries.length !== people) {
    throw new SharesError(`Enter one share for each person: ${people} people, ${entries.length} shares.`);
  }
  return entries.map(Number);
}

// Each person gets their exact part rounded down; the left-over cents go to the largest remainders, the earlier person first on a tie.
function splitCents(cents, shares) {
  const totalShares = shares.reduce((sum, share) => sum + BigInt(share), 0n);
  const parts = shares.map((share) => (BigInt(cents) * BigInt(share)) / totalShares);
  const remainders = shares.map((share) => (BigInt(cents) * BigInt(share)) % totalShares);
  const leftOver = cents - parts.reduce((sum, part) => sum + Number(part), 0);
  const order = shares
    .map((_, index) => index)
    .sort((a, b) => Number(remainders[b] - remainders[a]) || a - b);
  const result = parts.map(Number);
  for (const index of order.slice(0, leftOver)) result[index] += 1;
  return result;
}

export function splitBill({ total, tipPercent, people, shares }) {
  if (!(total >= 0)) throw new RangeError('total must be a non-negative number');
  if (!(tipPercent >= 0)) throw new RangeError('tipPercent must be a non-negative number');
  checkPeople(people);
  if (shares !== undefined && !shares.every(isShare)) {
    throw new RangeError('each share must be a whole number of at least 1');
  }

  const totalCents = Math.round(total * 100);
  const tipCents = Math.round((totalCents * tipPercent) / 100);
  const grandTotalCents = totalCents + tipCents;
  const result = { tip: tipCents / 100, grandTotal: grandTotalCents / 100, perPerson: grandTotalCents / 100 / people };
  if (shares === undefined) return result;
  return { ...result, shareCents: splitCents(grandTotalCents, shares) };
}
