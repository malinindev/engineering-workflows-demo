import { splitBill } from './calc.js';
import { NAME_MAX_LENGTH, createKeptBills, describeKeptBill, describeKeptBillsTotal, formatMoney } from './keptBills.js';

const form = document.getElementById('form');
const result = document.getElementById('result');
const keptSection = document.getElementById('kept');
const keptList = document.getElementById('kept-list');
const keptTotal = document.getElementById('kept-total');
const removeAllButton = document.getElementById('remove-all');
const keptBills = createKeptBills(() => localStorage);

function createNameForm(position, currentName) {
  const nameForm = document.createElement('form');
  const field = document.createElement('input');
  const saveButton = document.createElement('button');
  const message = document.createElement('p');
  field.type = 'text';
  field.maxLength = NAME_MAX_LENGTH;
  field.value = currentName ?? '';
  field.setAttribute('aria-label', 'Bill name');
  field.setAttribute('aria-describedby', `name-message-${position}`);
  saveButton.type = 'submit';
  saveButton.textContent = 'Save';
  message.id = `name-message-${position}`;
  message.setAttribute('role', 'alert');
  message.hidden = true;
  message.textContent = 'The name cannot be only spaces.';
  nameForm.addEventListener('submit', event => {
    event.preventDefault();
    if (keptBills.rename(position, field.value).refused) {
      message.hidden = false;
      return;
    }
    closeNameForm(position);
  });
  nameForm.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeNameForm(position);
  });
  nameForm.append(field, saveButton, message);
  return nameForm;
}

function closeNameForm(position) {
  renderKeptBills();
  keptList.querySelectorAll('.name-button')[position]?.focus();
}

function renderKeptBills(editingPosition) {
  keptList.replaceChildren(
    ...keptBills.list().map((bill, position) => {
      const item = document.createElement('li');
      const text = document.createElement('span');
      const removeButton = document.createElement('button');
      text.textContent = describeKeptBill(bill);
      removeButton.type = 'button';
      removeButton.className = 'remove-button';
      removeButton.textContent = 'Remove';
      removeButton.addEventListener('click', () => {
        keptBills.remove(position);
        renderKeptBills();
        focusAfterRemoval(position);
      });
      if (position === editingPosition) {
        item.append(text, createNameForm(position, bill.name), removeButton);
        return item;
      }
      const nameButton = document.createElement('button');
      nameButton.type = 'button';
      nameButton.className = 'name-button';
      nameButton.textContent = 'Name';
      nameButton.addEventListener('click', () => {
        renderKeptBills(position);
        keptList.querySelector('input').focus();
      });
      item.append(text, nameButton, removeButton);
      return item;
    }),
  );
  const totalText = describeKeptBillsTotal(keptBills.list());
  keptTotal.textContent = totalText ?? '';
  keptTotal.hidden = totalText === null;
  keptSection.hidden = keptBills.list().length === 0;
  removeAllButton.hidden = keptBills.list().length < 2;
}

function focusAfterRemoval(position) {
  const removeButtons = keptList.querySelectorAll('.remove-button');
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
