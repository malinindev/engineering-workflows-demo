import { parseBillCsv, splitBill } from './calc.js';

const form = document.getElementById('form');
const result = document.getElementById('result');

form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const { tip, grandTotal, perPerson } = splitBill({
      total: Number(document.getElementById('total').value),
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

const importButton = document.getElementById('import-button');
const importFile = document.getElementById('import-file');
const importError = document.getElementById('import-error');
const itemsList = document.getElementById('items');

importButton.addEventListener('click', () => importFile.click());

importFile.addEventListener('change', async () => {
  const file = importFile.files[0];
  importFile.value = '';
  if (!file) return;
  try {
    const { items, total } = parseBillCsv(await file.text());
    document.getElementById('total').value = total.toFixed(2);
    itemsList.replaceChildren(
      ...items.map(item => {
        const row = document.createElement('li');
        row.textContent = `${item.name} ${item.amount.toFixed(2)}`;
        return row;
      }),
    );
    importError.hidden = true;
    importError.textContent = '';
  } catch (error) {
    importError.textContent = error.message;
    importError.hidden = false;
  }
});
