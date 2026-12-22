import { splitBill, formatMoney } from './calc.js';
import { createHistory, isHistoryChange, MAX_BILLS } from './history.js';

const form = document.getElementById('form');
const result = document.getElementById('result');
const nameField = document.getElementById('name');
const saveButton = document.getElementById('save');
const status = document.getElementById('status');
const historyNotice = document.getElementById('history-notice');
const historyList = document.getElementById('history-list');
const numberFields = ['total', 'tip', 'people'].map(id => document.getElementById(id));

function getStorage() {
  try {
    return window.localStorage ?? undefined;
  } catch {
    return undefined;
  }
}

const history = createHistory(getStorage());
let lastCalculation = null;

function hideSave() {
  lastCalculation = null;
  saveButton.hidden = true;
}

function showHistory() {
  const { available, bills, unreadable } = history.list();
  if (!available) historyNotice.textContent = 'The history could not be read.';
  else if (unreadable) historyNotice.textContent = 'Some of the history could not be read.';
  else historyNotice.textContent = '';

  historyList.replaceChildren(
    ...bills.map(bill => {
      const item = document.createElement('li');
      const name = document.createElement('strong');
      name.textContent = bill.name;
      const date = document.createElement('p');
      date.textContent = new Date(bill.savedAt).toLocaleDateString();
      const amounts = document.createElement('p');
      amounts.textContent = `Total with tip: ${formatMoney(bill.grandTotal)}. Each person pays: ${formatMoney(bill.perPerson)}.`;
      item.append(name, date, amounts);
      return item;
    }),
  );
}

form.addEventListener('submit', event => {
  event.preventDefault();
  status.textContent = '';
  try {
    const numbers = {
      total: Number(document.getElementById('total').value),
      tipPercent: Number(document.getElementById('tip').value),
      people: Number(document.getElementById('people').value),
    };
    const { tip, grandTotal, perPerson } = splitBill(numbers);
    result.innerHTML = `<p>Tip: <strong id="tip-amount">${tip}</strong></p>
      <p>Total with tip: <strong id="grand-total">${grandTotal}</strong></p>
      <p>Each person pays: <strong id="per-person">${perPerson}</strong></p>`;
    lastCalculation = numbers;
    saveButton.hidden = !history.list().available;
  } catch (error) {
    result.innerHTML = `<p role="alert">${error.message}</p>`;
    hideSave();
  }
});

saveButton.addEventListener('click', () => {
  try {
    const { bill, removed } = history.save({ name: nameField.value, ...lastCalculation });
    status.textContent = removed
      ? `Saved “${bill.name}”. History keeps ${MAX_BILLS} bills, so the oldest, “${removed.name}”, was removed.`
      : `Saved “${bill.name}”.`;
    nameField.value = '';
    hideSave();
  } catch (error) {
    console.error(error);
    status.textContent = 'The bill was not saved: the browser did not allow it.';
  }
  showHistory();
});

for (const field of numberFields) field.addEventListener('input', hideSave);

window.addEventListener('storage', event => {
  if (isHistoryChange(event.key)) showHistory();
});

showHistory();
