import { splitBill } from './calc.js';

const form = document.getElementById('form');
const result = document.getElementById('result');

form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const { tip, grandTotal, perPerson } = splitBill({
      total: Number(document.getElementById('total').value),
      tipPercent: Number(document.getElementById('tip').value),
      people: Number(document.getElementById('people').value),
      roundUp: document.getElementById('round-up').checked,
    });
    result.innerHTML = `<p>Tip: <strong id="tip-amount">${tip.toFixed(2)}</strong></p>
      <p>Total with tip: <strong id="grand-total">${grandTotal.toFixed(2)}</strong></p>
      <p>Each person pays: <strong id="per-person">${perPerson.toFixed(2)}</strong></p>`;
  } catch (error) {
    result.innerHTML = `<p role="alert">${error.message}</p>`;
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') result.innerHTML = '';
});
