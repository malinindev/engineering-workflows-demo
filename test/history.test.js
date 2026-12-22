import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHistory, isHistoryChange } from '../src/history.js';

const BILL_KEY = 'splitbill.history.bill.';
const COUNTER_KEY = 'splitbill.history.counter';

function fakeStorage(entries = {}) {
  const map = new Map(Object.entries(entries));
  return {
    map,
    get length() {
      return map.size;
    },
    key: (index) => [...map.keys()][index] ?? null,
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => void map.set(key, String(value)),
    removeItem: (key) => void map.delete(key),
  };
}

function storedBill(overrides = {}) {
  return {
    id: 'x1',
    number: 1,
    name: 'Good',
    savedAt: '2026-12-01T10:00:00.000Z',
    total: 100,
    tipPercent: 10,
    people: 2,
    ...overrides,
  };
}

function withStoredBill(storage, bill) {
  storage.map.set(`${BILL_KEY}${bill.id}`, JSON.stringify(bill));
  return storage;
}

function names(history) {
  return history.list().bills.map((bill) => bill.name);
}

function saveBill(history, name = '', numbers = { total: 100, tipPercent: 10, people: 2 }) {
  return history.save({ name, ...numbers });
}

function fillTo(history, count) {
  for (let index = 1; index <= count; index += 1) saveBill(history);
}

test('saves a named bill with its amounts', () => {
  const history = createHistory(fakeStorage());
  saveBill(history, 'Dinner');
  const { available, bills, unreadable } = history.list();
  assert.equal(available, true);
  assert.equal(unreadable, false);
  assert.equal(bills.length, 1);
  assert.equal(bills[0].number, 1);
  assert.equal(bills[0].name, 'Dinner');
  assert.equal(bills[0].grandTotal, 110);
  assert.equal(bills[0].perPerson, 55);
});

test('numbers unnamed bills and lists newest first', () => {
  const history = createHistory(fakeStorage());
  saveBill(history, 'Dinner');
  saveBill(history, '', { total: 90, tipPercent: 10, people: 3 });
  saveBill(history, '   ', { total: 50, tipPercent: 0, people: 4 });
  assert.deepEqual(names(history), ['Bill 3', 'Bill 2', 'Dinner']);
  const [newest, middle] = history.list().bills;
  assert.equal(newest.grandTotal, 50);
  assert.equal(newest.perPerson, 12.5);
  assert.equal(middle.grandTotal, 99);
  assert.equal(middle.perPerson, 33);
});

test('keeps a 40-unit name as typed and rejects 41', () => {
  const history = createHistory(fakeStorage());
  const spaced = ` ${'a'.repeat(38)} `;
  const emoji = '😀'.repeat(20);
  saveBill(history, spaced);
  saveBill(history, emoji);
  assert.deepEqual(names(history), [emoji, spaced]);
  assert.throws(() => saveBill(history, 'a'.repeat(41)), RangeError);
  assert.equal(history.list().bills.length, 2);
});

test('rejects numbers the calculation rejects', () => {
  const history = createHistory(fakeStorage());
  assert.throws(() => saveBill(history, 'x', { total: 100, tipPercent: 10, people: 0 }), RangeError);
  assert.equal(history.list().bills.length, 0);
});

test('does not reuse a number', () => {
  const history = createHistory(fakeStorage());
  saveBill(history);
  saveBill(history);
  const third = saveBill(history).bill;
  history.remove(third.id);
  saveBill(history);
  assert.deepEqual(names(history), ['Bill 4', 'Bill 2', 'Bill 1']);
});

test('continues from the highest number when the counter is missing or corrupted', () => {
  for (const counter of [undefined, 'broken']) {
    const storage = fakeStorage();
    const history = createHistory(storage);
    fillTo(history, 3);
    if (counter === undefined) storage.map.delete(COUNTER_KEY);
    else storage.map.set(COUNTER_KEY, counter);
    saveBill(history);
    assert.equal(history.list().bills[0].name, 'Bill 4');
  }
});

test('deletes a bill and restores it to its old place', () => {
  const history = createHistory(fakeStorage());
  saveBill(history, 'A');
  const middle = saveBill(history, 'B').bill;
  saveBill(history, 'C');
  const deleted = history.remove(middle.id);
  assert.equal(deleted.name, 'B');
  assert.deepEqual(names(history), ['C', 'A']);
  const { removed } = history.restore(deleted);
  assert.equal(removed, null);
  assert.deepEqual(names(history), ['C', 'B', 'A']);
});

test('removing a missing bill returns nothing', () => {
  const history = createHistory(fakeStorage());
  assert.equal(history.remove('nope'), null);
});

test('the cap removes the oldest bill on save and returns it', () => {
  const history = createHistory(fakeStorage());
  fillTo(history, 50);
  const { removed } = saveBill(history, 'New');
  assert.equal(removed.name, 'Bill 1');
  const { bills } = history.list();
  assert.equal(bills.length, 50);
  assert.equal(bills[0].name, 'New');
  assert.equal(bills.at(-1).name, 'Bill 2');
});

test('restoring into a full history removes the oldest other bill and reports it', () => {
  const history = createHistory(fakeStorage());
  fillTo(history, 50);
  const third = history.list().bills[2];
  const deleted = history.remove(third.id);
  saveBill(history, 'New');
  const { removed } = history.restore(deleted);
  assert.equal(removed.name, 'Bill 1');
  const { bills } = history.list();
  assert.equal(bills.length, 50);
  assert.deepEqual(
    bills.slice(0, 4).map((bill) => bill.name),
    ['New', 'Bill 50', 'Bill 49', 'Bill 48'],
  );
  assert.equal(bills.at(-1).name, 'Bill 2');
});

test('skips each kind of broken item, reports it and leaves it in storage', () => {
  const storage = withStoredBill(fakeStorage(), storedBill());
  const broken = {
    notJson: 'broken',
    missingField: JSON.stringify({ id: 'b2', number: 2 }),
    zeroPeople: JSON.stringify(storedBill({ id: 'b3', number: 3, people: 0 })),
    longName: JSON.stringify(storedBill({ id: 'b4', number: 4, name: 'a'.repeat(41) })),
    emptyName: JSON.stringify(storedBill({ id: 'b5', number: 5, name: '' })),
    textTotal: JSON.stringify(storedBill({ id: 'b6', number: 6, total: '100' })),
    emptyTotal: JSON.stringify(storedBill({ id: 'b7', number: 7, total: '' })),
    listTip: JSON.stringify(storedBill({ id: 'b8', number: 8, tipPercent: [10] })),
    fractionNumber: JSON.stringify(storedBill({ id: 'b9', number: 2.5 })),
    numberName: JSON.stringify(storedBill({ id: 'b10', number: 10, name: 7 })),
    badTime: JSON.stringify(storedBill({ id: 'b11', number: 11, savedAt: 'later' })),
    negativeTotal: JSON.stringify(storedBill({ id: 'b12', number: 12, total: -5 })),
    numberId: JSON.stringify(storedBill({ id: 13, number: 13 })),
    nullItem: 'null',
  };
  for (const [name, value] of Object.entries(broken)) storage.map.set(`${BILL_KEY}${name}`, value);
  const history = createHistory(storage);
  const { bills, unreadable } = history.list();
  assert.equal(unreadable, true);
  assert.deepEqual(bills.map((bill) => bill.name), ['Good']);
  assert.equal(bills[0].grandTotal, 110);
  for (const [name, value] of Object.entries(broken)) assert.equal(storage.map.get(`${BILL_KEY}${name}`), value);
});

test('broken items do not count toward the cap', () => {
  const storage = fakeStorage({ [`${BILL_KEY}bad`]: 'broken' });
  const history = createHistory(storage);
  fillTo(history, 49);
  const { removed } = saveBill(history);
  assert.equal(removed, null);
  assert.equal(history.list().bills.length, 50);
});

test('ignores items of other apps', () => {
  const history = createHistory(fakeStorage({ theme: 'dark', 'other.bill.1': 'broken' }));
  assert.deepEqual(history.list(), { available: true, bills: [], unreadable: false });
});

test('reports unavailable when there is no storage', () => {
  const history = createHistory(undefined);
  assert.deepEqual(history.list(), { available: false, bills: [], unreadable: false });
  assert.throws(() => saveBill(history));
});

test('reports unavailable when the storage throws on access', () => {
  const throwing = () => {
    throw new Error('denied');
  };
  const storage = { getItem: throwing, setItem: throwing, removeItem: throwing, key: throwing };
  Object.defineProperty(storage, 'length', { get: throwing });
  const history = createHistory(storage);
  assert.deepEqual(history.list(), { available: false, bills: [], unreadable: false });
});

test('a failing write is reported and changes nothing', () => {
  const storage = fakeStorage();
  const history = createHistory(storage);
  saveBill(history, 'Kept');
  storage.setItem = () => {
    throw new Error('quota');
  };
  assert.throws(() => saveBill(history, 'Lost'), /quota/);
  assert.deepEqual(names(history), ['Kept']);
});

test('a failure on the second write of a save lists no bill and does not reuse the number', () => {
  const storage = fakeStorage();
  const history = createHistory(storage);
  saveBill(history, 'Kept');
  const setItem = storage.setItem;
  let writes = 0;
  storage.setItem = (key, value) => {
    writes += 1;
    if (writes === 2) throw new Error('quota');
    setItem(key, value);
  };
  assert.throws(() => saveBill(history, 'Lost'), /quota/);
  assert.deepEqual(names(history), ['Kept']);
  storage.setItem = setItem;
  saveBill(history);
  assert.deepEqual(names(history), ['Bill 3', 'Kept']);
});

test('recognizes history keys and a full clear as history changes', () => {
  assert.equal(isHistoryChange(`${BILL_KEY}abc`), true);
  assert.equal(isHistoryChange(COUNTER_KEY), true);
  assert.equal(isHistoryChange(null), true);
  assert.equal(isHistoryChange('theme'), false);
});

// Another tab acts in the middle of an action of this one: `onFirstWrite` runs just before the
// first write of the history under test.
function interleaved(storage, onFirstWrite) {
  let fired = false;
  return {
    get length() {
      return storage.length;
    },
    key: (index) => storage.key(index),
    getItem: (key) => storage.getItem(key),
    removeItem: (key) => storage.removeItem(key),
    setItem: (key, value) => {
      if (!fired) {
        fired = true;
        onFirstWrite();
      }
      storage.setItem(key, value);
    },
  };
}

test('two tabs saving at once get distinct numbers and names', () => {
  const storage = fakeStorage();
  const other = createHistory(storage);
  fillTo(other, 49);
  const history = createHistory(interleaved(storage, () => saveBill(other)));
  saveBill(history);
  const { bills } = other.list();
  assert.equal(new Set(bills.map((bill) => bill.number)).size, bills.length);
  assert.equal(new Set(bills.map((bill) => bill.name)).size, bills.length);
});

test('two tabs saving at once keep at most 50 bills', () => {
  const storage = fakeStorage();
  const other = createHistory(storage);
  fillTo(other, 49);
  const history = createHistory(interleaved(storage, () => saveBill(other)));
  const { removed } = saveBill(history);
  assert.equal(other.list().bills.length, 50);
  assert.equal(removed.name, 'Bill 1');
  saveBill(history);
  assert.equal(other.list().bills.length, 50);
});

test('a restore racing a save keeps at most 50 bills', () => {
  const storage = fakeStorage();
  const other = createHistory(storage);
  fillTo(other, 50);
  const deleted = other.remove(other.list().bills[2].id);
  const history = createHistory(interleaved(storage, () => saveBill(other)));
  history.restore(deleted);
  assert.equal(other.list().bills.length, 50);
});

test('bills with the same number list the later save first', () => {
  const storage = fakeStorage();
  withStoredBill(storage, storedBill({ id: 'a', number: 5, name: 'Earlier', savedAt: '2026-12-01T10:00:00.000Z' }));
  withStoredBill(storage, storedBill({ id: 'b', number: 5, name: 'Later', savedAt: '2026-12-02T10:00:00.000Z' }));
  assert.deepEqual(names(createHistory(storage)), ['Later', 'Earlier']);
});

test('storage that fails after startup reports unavailable and save fails loudly', () => {
  const storage = fakeStorage();
  const history = createHistory(storage);
  saveBill(history, 'Kept');
  const throwing = () => {
    throw new Error('revoked');
  };
  storage.getItem = throwing;
  storage.key = throwing;
  assert.deepEqual(history.list(), { available: false, bills: [], unreadable: false });
  assert.throws(() => saveBill(history), /revoked/);
  assert.throws(() => history.remove('x'), /revoked/);
});

test('an item whose id differs from its storage key is broken and left in storage', () => {
  const storage = fakeStorage();
  storage.map.set(`${BILL_KEY}x1`, JSON.stringify(storedBill({ id: 'x2' })));
  const history = createHistory(storage);
  const { bills, unreadable } = history.list();
  assert.equal(bills.length, 0);
  assert.equal(unreadable, true);
  assert.ok(storage.map.has(`${BILL_KEY}x1`));
});
