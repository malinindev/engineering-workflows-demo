import { splitBill, cashSplit } from './calc.js';
import { formatCashSplit } from './cash-format.js';

const form = document.getElementById('form');
const result = document.getElementById('result');

// Text the browser cannot read as a number (badInput) must fail the checks, not become 0.
function readNumber(id) {
  const el = document.getElementById(id);
  return el.validity.badInput ? NaN : Number(el.value);
}

form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const input = {
      total: readNumber('total'),
      tipPercent: readNumber('tip'),
      people: readNumber('people'),
    };
    const { tip, grandTotal, perPerson } = splitBill(input);
    const cash = cashSplit({ ...input, step: Number(document.getElementById('step').value) });
    result.innerHTML = `<p>Tip: <strong id="tip-amount">${tip}</strong></p>
      <p>Total with tip: <strong id="grand-total">${grandTotal}</strong></p>
      <p>Each person pays: <strong id="per-person">${perPerson}</strong></p>
      <p id="cash-split">${formatCashSplit(cash)}</p>`;
  } catch (error) {
    result.innerHTML = `<p role="alert">${error.message}</p>`;
  }
});
