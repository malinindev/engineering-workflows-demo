import { parseBillCsv, splitBill } from './calc.js';

const form = document.getElementById('form');
const result = document.getElementById('result');
const totalInput = document.getElementById('total');
const billFile = document.getElementById('bill-file');
const billItems = document.getElementById('bill-items');

const formatCents = cents => (cents / 100).toFixed(2);

function appendParagraph(parent, text, attributes = {}) {
  const paragraph = document.createElement('p');
  paragraph.textContent = text;
  Object.entries(attributes).forEach(([name, value]) => paragraph.setAttribute(name, value));
  parent.append(paragraph);
}

function showBillFile({ items, skipped, totalCents }) {
  billItems.replaceChildren();
  if (items.length === 0) {
    appendParagraph(billItems, 'No valid rows were found in the file.', { role: 'alert' });
  } else {
    const list = document.createElement('ul');
    items.forEach(item => {
      const entry = document.createElement('li');
      entry.textContent = `${item.name} ${formatCents(item.amountCents)}`;
      list.append(entry);
    });
    billItems.append(list);
    totalInput.value = formatCents(totalCents);
  }
  skipped.forEach(row => appendParagraph(billItems, `Skipped line ${row.line}: ${row.text}`));
}

billFile.addEventListener('change', async () => {
  const [file] = billFile.files;
  if (!file) return;
  try {
    showBillFile(parseBillCsv(await file.text()));
  } catch (error) {
    billItems.replaceChildren();
    appendParagraph(billItems, `Could not read the file: ${error.message}`, { role: 'alert' });
  }
  billFile.value = '';
});

form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const { tip, grandTotal, perPerson } = splitBill({
      total: Number(totalInput.value),
      tipPercent: Number(document.getElementById('tip').value),
      people: Number(document.getElementById('people').value),
    });
    result.innerHTML = `<p>Tip: <strong id="tip-amount">${tip}</strong></p>
      <p>Total with tip: <strong id="grand-total">${grandTotal}</strong></p>
      <p>Each person pays: <strong id="per-person">${perPerson}</strong></p>`;
  } catch (error) {
    result.innerHTML = `<p role="alert">${error.message}</p>`;
  }
});
