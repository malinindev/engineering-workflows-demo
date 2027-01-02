import { splitBill } from './calc.js';
import { renderResult } from './render.js';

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
    result.innerHTML = renderResult({ tip, grandTotal, perPerson });
  } catch (error) {
    result.innerHTML = `<p role="alert">${error.message}</p>`;
  }
});
