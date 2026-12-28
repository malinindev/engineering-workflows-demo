import { splitBill, splitCsv } from './calc.js';

const form = document.getElementById('form');
const result = document.getElementById('result');

function downloadCsv(text) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
  link.download = 'split.csv';
  link.click();
  URL.revokeObjectURL(link.href);
}

form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const input = {
      total: Number(document.getElementById('total').value),
      tipPercent: Number(document.getElementById('tip').value),
      people: Number(document.getElementById('people').value),
    };
    const split = splitBill(input);
    const { tip, grandTotal, perPerson } = split;
    result.innerHTML = `<p>Tip: <strong id="tip-amount">${tip}</strong></p>
      <p>Total with tip: <strong id="grand-total">${grandTotal}</strong></p>
      <p>Each person pays: <strong id="per-person">${perPerson}</strong></p>
      <button type="button" id="download-csv">Download CSV</button>`;
    document.getElementById('download-csv').addEventListener('click', () => downloadCsv(splitCsv(input, split)));
  } catch (error) {
    result.innerHTML = `<p role="alert">${error.message}</p>`;
  }
});
