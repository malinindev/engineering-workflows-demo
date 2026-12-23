import { splitBill } from './calc.js';
import { createKeptBills, describeKeptBill, formatMoney } from './keptBills.js';

const form = document.getElementById('form');
const result = document.getElementById('result');
const keptSection = document.getElementById('kept');
const keptList = document.getElementById('kept-list');
const removeAllButton = document.getElementById('remove-all');
const keptBills = createKeptBills(() => localStorage);

function renderKeptBills() {
  keptList.replaceChildren(
    ...keptBills.list().map((bill, position) => {
      const item = document.createElement('li');
      const text = document.createElement('span');
      const removeButton = document.createElement('button');
      text.textContent = describeKeptBill(bill);
      removeButton.type = 'button';
      removeButton.textContent = 'Remove';
      removeButton.addEventListener('click', () => {
        keptBills.remove(position);
        renderKeptBills();
        focusAfterRemoval(position);
      });
      item.append(text, removeButton);
      return item;
    }),
  );
  keptSection.hidden = keptBills.list().length === 0;
  removeAllButton.hidden = keptBills.list().length < 2;
}

function focusAfterRemoval(position) {
  const removeButtons = keptList.querySelectorAll('button');
  const nearest = removeButtons[Math.min(position, removeButtons.length - 1)];
  (nearest ?? document.getElementById('total')).focus();
}

removeAllButton.addEventListener('click', () => {
  keptBills.removeAll();
  renderKeptBills();
  document.getElementById('total').focus();
});

function createKeepButton(bill) {
  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'keep';
  button.textContent = 'Keep';
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-disabled') === 'true') return;
    keptBills.add(bill);
    renderKeptBills();
    button.textContent = 'Kept';
    button.setAttribute('aria-disabled', 'true');
  });
  return button;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const { tip, grandTotal, perPerson } = splitBill({
      total: Number(document.getElementById('total').value),
      tipPercent: Number(document.getElementById('tip').value),
      people: Number(document.getElementById('people').value),
    });
    result.innerHTML = `<p>Tip: <strong id="tip-amount">${formatMoney(tip)}</strong></p>
      <p>Total with tip: <strong id="grand-total">${formatMoney(grandTotal)}</strong></p>
      <p>Each person pays: <strong id="per-person">${formatMoney(perPerson)}</strong></p>`;
    result.append(createKeepButton({ grandTotal, people: Number(document.getElementById('people').value), perPerson }));
  } catch (error) {
    result.innerHTML = `<p role="alert">${error.message}</p>`;
  }
});

renderKeptBills();
