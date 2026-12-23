// Kept bills: the list rules, the guarded browser storage and the money text.
const STORAGE_KEY = 'keptBills';
const MAX_KEPT_BILLS = 5;
export const NAME_MAX_LENGTH = 40;

function isValidBill(bill) {
  return (
    typeof bill === 'object' &&
    bill !== null &&
    Number.isFinite(bill.grandTotal) &&
    bill.grandTotal >= 0 &&
    Number.isFinite(bill.perPerson) &&
    bill.perPerson >= 0 &&
    Number.isInteger(bill.people) &&
    bill.people >= 1
  );
}

function isValidName(name) {
  return typeof name === 'string' && name.trim() !== '' && name.length <= NAME_MAX_LENGTH;
}

function pickBill({ grandTotal, people, perPerson, name }) {
  const picked = { grandTotal, people, perPerson };
  return isValidName(name) ? { ...picked, name } : picked;
}

function readStoredBills(getStorage) {
  try {
    const stored = getStorage().getItem(STORAGE_KEY);
    if (stored === null) return [];
    const bills = JSON.parse(stored);
    if (!Array.isArray(bills) || !bills.every(isValidBill)) {
      console.warn('Kept bills: the stored list is broken, starting empty');
      return [];
    }
    return bills.slice(0, MAX_KEPT_BILLS).map(pickBill);
  } catch (error) {
    console.warn('Kept bills: cannot read the stored list, starting empty', error);
    return [];
  }
}

function writeStoredBills(getStorage, bills) {
  try {
    getStorage().setItem(STORAGE_KEY, JSON.stringify(bills));
  } catch (error) {
    console.warn('Kept bills: cannot store the list, it lasts while the page is open', error);
  }
}

// getStorage returns the browser's local storage; it is called inside the guard because a browser may throw on that access.
export function createKeptBills(getStorage) {
  let bills = readStoredBills(getStorage);

  return {
    list: () => bills,
    add(bill) {
      if (!isValidBill(bill)) {
        console.warn('Kept bills: refused a bill with invalid numbers');
        return bills;
      }
      bills = [pickBill(bill), ...bills].slice(0, MAX_KEPT_BILLS);
      writeStoredBills(getStorage, bills);
      return bills;
    },
    remove(position) {
      if (!Number.isInteger(position) || position < 0 || position >= bills.length) return bills;
      bills = bills.filter((_, index) => index !== position);
      writeStoredBills(getStorage, bills);
      return bills;
    },
    // A refused name (empty, spaces only or over the limit) changes nothing.
    rename(position, typedName) {
      const name = typedName.trim();
      if (!isValidName(name)) return { refused: true, bills };
      if (!Number.isInteger(position) || position < 0 || position >= bills.length) {
        return { refused: false, bills };
      }
      bills = bills.map((bill, index) => (index === position ? { ...bill, name } : bill));
      writeStoredBills(getStorage, bills);
      return { refused: false, bills };
    },
    removeAll() {
      bills = [];
      writeStoredBills(getStorage, bills);
      return bills;
    },
  };
}

// toFixed switches to exponent notation from 1e21, which the form accepts.
export function formatMoney(amount) {
  if (Math.abs(amount) >= 1e21) return `${BigInt(amount)}.00`;
  return amount.toFixed(2);
}

export function describeKeptBill({ grandTotal, people, perPerson, name }) {
  const peopleText = people === 1 ? '1 person' : `${people} people`;
  const namePrefix = name === undefined ? '' : `${name} · `;
  return `${namePrefix}Total with tip ${formatMoney(grandTotal)} · ${peopleText} · ${formatMoney(perPerson)} each`;
}

function shownCents(amount) {
  return BigInt(formatMoney(amount).replace('.', ''));
}

export function describeKeptBillsTotal(bills) {
  if (bills.length === 0) return null;
  const totalCents = bills.reduce((sum, { grandTotal }) => sum + shownCents(grandTotal), 0n);
  const digits = totalCents.toString().padStart(3, '0');
  const countText = bills.length === 1 ? '1 kept bill' : `${bills.length} kept bills`;
  return `${countText} · total with tip ${digits.slice(0, -2)}.${digits.slice(-2)}`;
}
