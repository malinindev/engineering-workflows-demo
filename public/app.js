import { splitBill, splitFileName, splitText } from './calc.js';

const form = document.getElementById('form');
const result = document.getElementById('result');

function downloadText(fileName, text) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const inputs = {
      total: Number(document.getElementById('total').value),
      tipPercent: Number(document.getElementById('tip').value),
      people: Number(document.getElementById('people').value),
    };
    const split = splitBill(inputs);
    const { tip, grandTotal, perPerson } = split;
    result.innerHTML = `<p>Tip: <strong id="tip-amount">${tip}</strong></p>
      <p>Total with tip: <strong id="grand-total">${grandTotal}</strong></p>
      <p>Each person pays: <strong id="per-person">${perPerson}</strong></p>`;
    const downloadButton = document.createElement('button');
    downloadButton.type = 'button';
    downloadButton.id = 'download-text';
    downloadButton.textContent = 'Download as text';
    downloadButton.addEventListener('click', () => downloadText(splitFileName(new Date()), splitText(inputs, split)));
    result.append(downloadButton);
  } catch (error) {
    result.innerHTML = `<p role="alert">${error.message}</p>`;
  }
});
