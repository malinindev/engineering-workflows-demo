import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createKeptBills, describeKeptBill, formatMoney } from '../public/keptBills.js';

const KEY = 'keptBills';
const bill = (grandTotal, people, perPerson) => ({ grandTotal, people, perPerson });

function fakeStorage(initial = {}) {
  const items = { ...initial };
  return {
    items,
    getItem: (key) => (key in items ? items[key] : null),
    setItem: (key, value) => {
      items[key] = String(value);
    },
  };
}

const failingWrites = (stored = null) => ({
  getItem: () => stored,
  setItem: () => {
    throw new Error('full');
  },
});

const silent = (run) => {
  const warn = console.warn;
  console.warn = () => {};
  try {
    return run();
  } finally {
    console.warn = warn;
  }
};

test('starts empty when nothing is stored', () => {
  assert.deepEqual(createKeptBills(() => fakeStorage()).list(), []);
});

test('adding a bill to an empty list stores it', () => {
  const storage = fakeStorage();
  const kept = createKeptBills(() => storage);
  assert.deepEqual(kept.add(bill(110, 2, 55)), [bill(110, 2, 55)]);
  assert.deepEqual(JSON.parse(storage.items[KEY]), [bill(110, 2, 55)]);
});

test('a new bill goes first', () => {
  const kept = createKeptBills(() => fakeStorage());
  kept.add(bill(110, 2, 55));
  assert.deepEqual(kept.add(bill(50, 5, 10)), [bill(50, 5, 10), bill(110, 2, 55)]);
});

test('a sixth bill pushes out the oldest', () => {
  const kept = createKeptBills(() => fakeStorage());
  for (let people = 1; people <= 6; people += 1) kept.add(bill(60, people, 60 / people));
  assert.deepEqual(
    kept.list().map((entry) => entry.people),
    [6, 5, 4, 3, 2],
  );
});

test('a fresh load reads back what was kept', () => {
  const storage = fakeStorage();
  const first = createKeptBills(() => storage);
  first.add(bill(110, 2, 55));
  first.add(bill(50, 5, 10));
  assert.deepEqual(createKeptBills(() => storage).list(), first.list());
});

test('stored text that is not JSON gives an empty list, and adding replaces it', () => {
  const storage = fakeStorage({ [KEY]: '{oops' });
  const kept = silent(() => createKeptBills(() => storage));
  assert.deepEqual(kept.list(), []);
  kept.add(bill(110, 2, 55));
  assert.deepEqual(JSON.parse(storage.items[KEY]), [bill(110, 2, 55)]);
});

test('a stored object or number in place of an array gives an empty list', () => {
  for (const stored of ['{"grandTotal":1}', '5', 'null']) {
    assert.deepEqual(silent(() => createKeptBills(() => fakeStorage({ [KEY]: stored })).list()), []);
  }
});

test('a malformed bill makes the whole stored list empty', () => {
  const malformed = [
    { grandTotal: 110, people: 0, perPerson: 55 },
    { grandTotal: 110, people: 1.5, perPerson: 55 },
    { grandTotal: 110, people: '2', perPerson: 55 },
    { grandTotal: -1, people: 2, perPerson: 55 },
    { people: 2, perPerson: 55 },
  ];
  for (const entry of malformed) {
    const stored = JSON.stringify([bill(50, 5, 10), entry]);
    assert.deepEqual(silent(() => createKeptBills(() => fakeStorage({ [KEY]: stored })).list()), []);
  }
});

test('seven stored bills give the first five', () => {
  const stored = JSON.stringify(Array.from({ length: 7 }, (_, index) => bill(10, index + 1, 10 / (index + 1))));
  const kept = createKeptBills(() => fakeStorage({ [KEY]: stored }));
  assert.deepEqual(
    kept.list().map((entry) => entry.people),
    [1, 2, 3, 4, 5],
  );
});

test('a bill with an extra field is accepted', () => {
  const stored = JSON.stringify([{ ...bill(110, 2, 55), note: 'x' }]);
  assert.deepEqual(createKeptBills(() => fakeStorage({ [KEY]: stored })).list(), [bill(110, 2, 55)]);
});

test('storage whose access throws gives an empty list and adding still works', () => {
  const kept = silent(() =>
    createKeptBills(() => {
      throw new Error('blocked');
    }),
  );
  assert.deepEqual(kept.list(), []);
  assert.deepEqual(
    silent(() => kept.add(bill(110, 2, 55))),
    [bill(110, 2, 55)],
  );
});

test('storage whose read throws gives an empty list', () => {
  const storage = {
    getItem: () => {
      throw new Error('no read');
    },
    setItem: () => {},
  };
  assert.deepEqual(silent(() => createKeptBills(() => storage).list()), []);
});

test('storage whose write throws keeps every added bill on the page', () => {
  const storage = {
    getItem: () => null,
    setItem: () => {
      throw new Error('full');
    },
  };
  const kept = createKeptBills(() => storage);
  assert.deepEqual(
    silent(() => kept.add(bill(110, 2, 55))),
    [bill(110, 2, 55)],
  );
  assert.deepEqual(
    silent(() => kept.add(bill(50, 5, 10))),
    [bill(50, 5, 10), bill(110, 2, 55)],
  );
});

test('storage whose write throws still loads the bills it holds', () => {
  const stored = JSON.stringify([bill(50, 5, 10), bill(110, 2, 55)]);
  const storage = {
    getItem: () => stored,
    setItem: () => {
      throw new Error('full');
    },
  };
  assert.deepEqual(createKeptBills(() => storage).list(), [bill(50, 5, 10), bill(110, 2, 55)]);
});

test('a bill with an infinite share is refused and the stored list stays', () => {
  const storage = fakeStorage();
  const kept = createKeptBills(() => storage);
  kept.add(bill(110, 2, 55));
  const before = storage.items[KEY];
  assert.deepEqual(
    silent(() => kept.add(bill(Infinity, 1, Infinity))),
    [bill(110, 2, 55)],
  );
  assert.equal(storage.items[KEY], before);
});

test('money has two decimals', () => {
  assert.equal(formatMoney(55), '55.00');
  assert.equal(formatMoney(36.666666666666664), '36.67');
  assert.equal(formatMoney(0), '0.00');
  assert.equal(formatMoney(110), '110.00');
});

test('money of 1e21 has no exponent', () => {
  const text = formatMoney(1e21);
  assert.match(text, /^\d+\.00$/);
});

test('a bill line holds its three values, and says 1 person for one', () => {
  assert.equal(describeKeptBill(bill(110, 2, 55)), 'Total with tip 110.00 · 2 people · 55.00 each');
  assert.match(describeKeptBill(bill(40, 1, 40)), /· 1 person ·/);
});

test('removing position 1 of three bills keeps the others in order and stores them', () => {
  const storage = fakeStorage();
  const kept = createKeptBills(() => storage);
  kept.add(bill(30, 3, 10));
  kept.add(bill(20, 2, 10));
  kept.add(bill(10, 1, 10));
  assert.deepEqual(kept.remove(1), [bill(10, 1, 10), bill(30, 3, 10)]);
  assert.deepEqual(JSON.parse(storage.items[KEY]), [bill(10, 1, 10), bill(30, 3, 10)]);
});

test('removing the only bill leaves an empty stored list', () => {
  const storage = fakeStorage();
  const kept = createKeptBills(() => storage);
  kept.add(bill(110, 2, 55));
  assert.deepEqual(kept.remove(0), []);
  assert.deepEqual(JSON.parse(storage.items[KEY]), []);
});

test('removing a position outside the list changes nothing', () => {
  const kept = createKeptBills(() => fakeStorage());
  kept.add(bill(110, 2, 55));
  for (const position of [-1, 1, 0.5, Number.NaN]) {
    assert.deepEqual(kept.remove(position), [bill(110, 2, 55)]);
  }
});

test('remove all leaves an empty stored list', () => {
  const storage = fakeStorage();
  const kept = createKeptBills(() => storage);
  kept.add(bill(110, 2, 55));
  kept.add(bill(50, 5, 10));
  assert.deepEqual(kept.removeAll(), []);
  assert.deepEqual(JSON.parse(storage.items[KEY]), []);
});

test('with storage that cannot be written, removing still changes the list on the page', () => {
  const kept = createKeptBills(() => failingWrites());
  silent(() => {
    kept.add(bill(110, 2, 55));
    kept.add(bill(50, 5, 10));
    assert.deepEqual(kept.remove(0), [bill(110, 2, 55)]);
    assert.deepEqual(kept.removeAll(), []);
  });
});
