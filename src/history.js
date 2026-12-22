import { splitBill } from './calc.js';

export const MAX_BILLS = 50;
export const MAX_NAME_LENGTH = 40;

const MAX_NUMBER_ATTEMPTS = 5;

const PREFIX = 'splitbill.history.';
const BILL_PREFIX = `${PREFIX}bill.`;
const COUNTER_KEY = `${PREFIX}counter`;

const isWholeNumberFrom1 = (value) => Number.isInteger(value) && value >= 1;

function readBill(text) {
  let item;
  try {
    item = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof item !== 'object' || item === null) return null;

  const { id, number, name, savedAt, total, tipPercent, people } = item;
  const valid =
    typeof id === 'string' &&
    isWholeNumberFrom1(number) &&
    typeof name === 'string' &&
    name.length >= 1 &&
    name.length <= MAX_NAME_LENGTH &&
    typeof savedAt === 'string' &&
    !Number.isNaN(Date.parse(savedAt)) &&
    Number.isFinite(total) &&
    Number.isFinite(tipPercent) &&
    isWholeNumberFrom1(people);
  if (!valid) return null;

  try {
    return { id, number, name, savedAt, total, tipPercent, people, ...splitBill({ total, tipPercent, people }) };
  } catch {
    return null;
  }
}

function toStoredText({ id, number, name, savedAt, total, tipPercent, people }) {
  return JSON.stringify({ id, number, name, savedAt, total, tipPercent, people });
}

function isUsable(storage) {
  if (!storage) return false;
  try {
    void storage.length;
    storage.getItem(COUNTER_KEY);
    return true;
  } catch {
    return false;
  }
}

function newId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

// Tells whether a `storage` event key (null on a full clear) concerns the history.
export function isHistoryChange(key) {
  return key === null || key.startsWith(PREFIX);
}

// The history of split bills in a Web Storage object: one item per bill, so a broken item costs
// only itself and two tabs never overwrite each other's change.
export function createHistory(storage) {
  const available = isUsable(storage);

  function requireAvailable() {
    if (!available) throw new Error('the history storage is not available');
  }

  // Reads every bill, newest first; a storage that fails here throws.
  function readList() {
    const bills = [];
    let unreadable = false;
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (!key?.startsWith(BILL_PREFIX)) continue;
      const text = storage.getItem(key);
      if (text === null) continue;
      const bill = readBill(text);
      // An id that differs from its key could not be removed again by that id.
      if (bill && key === `${BILL_PREFIX}${bill.id}`) bills.push(bill);
      else unreadable = true;
    }
    bills.sort(
      (first, second) =>
        second.number - first.number ||
        Date.parse(second.savedAt) - Date.parse(first.savedAt) ||
        second.id.localeCompare(first.id),
    );
    return { available: true, bills, unreadable };
  }

  function list() {
    if (!available) return { available: false, bills: [], unreadable: false };
    try {
      return readList();
    } catch {
      return { available: false, bills: [], unreadable: false };
    }
  }

  function readCounter() {
    const value = Number(storage.getItem(COUNTER_KEY));
    return isWholeNumberFrom1(value) ? value : 0;
  }

  function nextNumber(bills) {
    return Math.max(readCounter(), bills[0]?.number ?? 0) + 1;
  }

  // Another tab may have written in between, so the cap is applied to what storage holds now,
  // never to an earlier snapshot. The bill `keptId` is never the one removed.
  function enforceCap(keptId) {
    let { bills } = readList();
    let firstRemoved = null;
    while (bills.length > MAX_BILLS) {
      const oldest = bills.findLast((bill) => bill.id !== keptId);
      storage.removeItem(`${BILL_PREFIX}${oldest.id}`);
      firstRemoved ??= oldest;
      bills = bills.filter((bill) => bill !== oldest);
    }
    return firstRemoved;
  }

  function save({ name, total, tipPercent, people }) {
    requireAvailable();
    if (name.length > MAX_NAME_LENGTH) throw new RangeError(`name must have at most ${MAX_NAME_LENGTH} characters`);
    splitBill({ total, tipPercent, people });

    const id = newId();
    const savedAt = new Date().toISOString();
    let number = nextNumber(readList().bills);
    let text;
    // The counter goes first: a failed write then skips a number and never loses the order.
    function write() {
      storage.setItem(COUNTER_KEY, String(number));
      text = toStoredText({ id, number, name: name.trim() === '' ? `Bill ${number}` : name, savedAt, total, tipPercent, people });
      storage.setItem(`${BILL_PREFIX}${id}`, text);
    }
    write();

    // Two tabs can pick the same number; the one that sees the clash moves to a fresh number.
    for (let attempt = 0; attempt < MAX_NUMBER_ATTEMPTS; attempt += 1) {
      const { bills } = readList();
      if (!bills.some((bill) => bill.id !== id && bill.number === number)) break;
      number = nextNumber(bills);
      write();
    }

    return { bill: readBill(text), removed: enforceCap(id) };
  }

  function remove(id) {
    requireAvailable();
    const bill = readList().bills.find((candidate) => candidate.id === id);
    if (!bill) return null;
    storage.removeItem(`${BILL_PREFIX}${id}`);
    return bill;
  }

  function restore(bill) {
    requireAvailable();
    storage.setItem(`${BILL_PREFIX}${bill.id}`, toStoredText(bill));
    return { removed: enforceCap(bill.id) };
  }

  return { list, save, remove, restore };
}
