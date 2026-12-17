import { splitBill } from './calc.js';
import { linesToText } from './result-text.js';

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
      <p>Each person pays: <strong id="per-person">${perPerson}</strong></p>
      <button type="button" id="copy">Copy</button>`;
  } catch (error) {
    result.innerHTML = `<p role="alert">${error.message}</p>`;
  }
});

document.getElementById('reset').addEventListener('click', () => {
  form.reset();
  result.innerHTML = '';
});

result.addEventListener('click', async event => {
  const button = event.target.closest('#copy');
  if (!button) return;
  const text = linesToText([...result.querySelectorAll('p')].map(p => p.textContent));
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    return;
  }
  button.textContent = 'Copied';
  clearTimeout(button._t);
  button._t = setTimeout(() => { button.textContent = 'Copy'; }, 1500);
});
