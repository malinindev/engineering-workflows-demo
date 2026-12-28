import { formatMoney, splitBill, splitToCsv } from './calc.js';

const form = document.getElementById('form');
const result = document.getElementById('result');

form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const input = {
      total: Number(document.getElementById('total').value),
      tipPercent: Number(document.getElementById('tip').value),
      people: Number(document.getElementById('people').value),
    };
    const { tip, grandTotal, perPerson } = splitBill(input);
    result.innerHTML = `<p>Tip: <strong id="tip-amount">${formatMoney(tip)}</strong></p>
      <p>Total with tip: <strong id="grand-total">${formatMoney(grandTotal)}</strong></p>
      <p>Each person pays: <strong id="per-person">${formatMoney(perPerson)}</strong></p>
      <button type="button" id="download-csv">Download CSV</button>`;
    document.getElementById('download-csv').addEventListener('click', () => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([splitToCsv({ ...input, perPerson })], { type: 'text/csv' }));
      link.download = 'split.csv';
      link.click();
      URL.revokeObjectURL(link.href);
    });
  } catch (error) {
    result.innerHTML = `<p role="alert">${error.message}</p>`;
  }
});
