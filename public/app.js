import { renderResult, splitBill } from './calc.js';

const form = document.getElementById('form');
const result = document.getElementById('result');

form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    result.innerHTML = renderResult(splitBill({
      total: Number(document.getElementById('total').value),
      tipPercent: Number(document.getElementById('tip').value),
      people: Number(document.getElementById('people').value),
    }));
  } catch (error) {
    result.innerHTML = `<p role="alert">${error.message}</p>`;
  }
});
