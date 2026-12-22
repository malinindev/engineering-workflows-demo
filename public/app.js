import { splitBill, formatMoney } from './calc.js';
import { historyToCsv } from './historyCsv.js';
import { createHistory, isHistoryChange, MAX_BILLS, MAX_NAME_LENGTH } from './history.js';

const form = document.getElementById('form');
const result = document.getElementById('result');
const nameField = document.getElementById('name');
const saveButton = document.getElementById('save');
const status = document.getElementById('status-message');
const undoButton = document.getElementById('undo');
const downloadButton = document.getElementById('download-csv');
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

nameField.maxLength = MAX_NAME_LENGTH;
const history = createHistory(getStorage());
const UNDO_MILLISECONDS = 10_000;
const DOWNLOAD_URL_MILLISECONDS = 10_000;
let lastCalculation = null;
let undoOffer = null;

const capMessage = removed => `History keeps ${MAX_BILLS} bills, so the oldest, “${removed.name}”, was removed.`;

function endUndoOffer() {
  clearTimeout(undoOffer?.timer);
  undoOffer = null;
  undoButton.hidden = true;
}

function hideSave() {
  lastCalculation = null;
  saveButton.hidden = true;
}

function showHistory() {
  const { available, bills, unreadable } = history.list();
  if (!available) historyNotice.textContent = 'The history could not be read.';
  else if (unreadable) historyNotice.textContent = 'Some of the history could not be read.';
  else historyNotice.textContent = '';

  downloadButton.hidden = !available || bills.length === 0;
  historyList.replaceChildren(
    ...bills.map(bill => {
      const item = document.createElement('li');
      const name = document.createElement('strong');
      name.textContent = bill.name;
      const date = document.createElement('p');
      date.textContent = new Date(bill.savedAt).toLocaleDateString();
      const amounts = document.createElement('p');
      amounts.textContent = `Total with tip: ${formatMoney(bill.grandTotal)}. Each person pays: ${formatMoney(bill.perPerson)}.`;
      const load = document.createElement('button');
      load.type = 'button';
      load.dataset.action = 'load';
      load.dataset.id = bill.id;
      load.textContent = 'Load';
      load.setAttribute('aria-label', `Load “${bill.name}”`);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.dataset.action = 'delete';
      remove.dataset.id = bill.id;
      remove.textContent = 'Delete';
      remove.setAttribute('aria-label', `Delete “${bill.name}”`);
      item.append(name, date, amounts, load, remove);
      return item;
    }),
  );
  return available;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (!undoOffer) status.textContent = '';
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
    saveButton.hidden = !showHistory();
  } catch (error) {
    result.innerHTML = `<p role="alert">${error.message}</p>`;
    hideSave();
  }
});

saveButton.addEventListener('click', () => {
  try {
    const { bill, removed } = history.save({ name: nameField.value, ...lastCalculation });
    status.textContent = removed
      ? `Saved “${bill.name}”. ${capMessage(removed)}`
      : `Saved “${bill.name}”.`;
    nameField.value = '';
    hideSave();
  } catch (error) {
    console.error(error);
    status.textContent = 'The bill was not saved: the browser did not allow it.';
  }
  showHistory();
});

function loadBill(id) {
  const bill = history.list().bills.find(candidate => candidate.id === id);
  if (!bill) return showHistory();
  document.getElementById('total').value = bill.total;
  document.getElementById('tip').value = bill.tipPercent;
  document.getElementById('people').value = bill.people;
  result.innerHTML = '';
  if (!undoOffer) status.textContent = '';
  hideSave();
  document.getElementById('total').focus();
}

function deleteBill(id) {
  try {
    const bill = history.remove(id);
    if (bill) {
      endUndoOffer();
      undoOffer = { bill, timer: setTimeout(endUndoOffer, UNDO_MILLISECONDS) };
      undoButton.hidden = false;
      status.textContent = `“${bill.name}” deleted.`;
    }
  } catch (error) {
    console.error(error);
    status.textContent = 'The bill was not deleted: the browser did not allow it.';
  }
  showHistory();
}

historyList.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  if (button.dataset.action === 'load') loadBill(button.dataset.id);
  else deleteBill(button.dataset.id);
});

undoButton.addEventListener('click', () => {
  if (!undoOffer) return;
  const { bill } = undoOffer;
  try {
    const { removed } = history.restore(bill);
    status.textContent = removed ? `“${bill.name}” restored. ${capMessage(removed)}` : `“${bill.name}” restored.`;
    endUndoOffer();
  } catch (error) {
    console.error(error);
    status.textContent = 'The bill was not restored: the browser did not allow it.';
  }
  showHistory();
});

downloadButton.addEventListener('click', () => {
  const { bills } = history.list();
  if (bills.length === 0) return showHistory();
  const url = URL.createObjectURL(new Blob([historyToCsv(bills)], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'bill-history.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), DOWNLOAD_URL_MILLISECONDS);
});

for (const field of numberFields) field.addEventListener('input', hideSave);

window.addEventListener('storage', event => {
  if (isHistoryChange(event.key)) showHistory();
});

showHistory();
