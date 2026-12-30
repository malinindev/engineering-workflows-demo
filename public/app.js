import { splitBill } from './calc.js';

const form = document.getElementById('form');
const result = document.getElementById('result');

form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const { tip, grandTotal, perPerson, withoutTipPerPerson } = splitBill({
      total: Number(document.getElementById('total').value),
      tipPercent: Number(document.getElementById('tip').value),
      people: Number(document.getElementById('people').value),
    });
    result.innerHTML = `<p>Tip: <strong id="tip-amount">${tip.toFixed(2)}</strong></p>
      <p>Total with tip: <strong id="grand-total">${grandTotal.toFixed(2)}</strong></p>
      <p>Each person pays: <strong id="per-person">${perPerson.toFixed(2)}</strong></p>
      <p>Without tip: <strong id="without-tip-per-person">${withoutTipPerPerson.toFixed(2)}</strong> per person</p>`;
  } catch (error) {
    result.innerHTML = `<p role="alert">${error.message}</p>`;
  }
});
