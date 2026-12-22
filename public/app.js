import { isSharesError, parseShares, splitBill } from './calc.js';

const form = document.getElementById('form');
const result = document.getElementById('result');
const sharesError = document.getElementById('shares-error');

function renderPeople(shareCents) {
  return shareCents
    .map((cents, index) => `<p>Person ${index + 1}: <strong>${(cents / 100).toFixed(2)}</strong></p>`)
    .join('');
}

form.addEventListener('submit', event => {
  event.preventDefault();
  sharesError.textContent = '';
  try {
    const people = Number(document.getElementById('people').value);
    const shares = parseShares(document.getElementById('shares').value, people);
    const { tip, grandTotal, perPerson, shareCents } = splitBill({
      total: Number(document.getElementById('total').value),
      tipPercent: Number(document.getElementById('tip').value),
      people,
      ...(shares && { shares }),
    });
    const lines = shareCents
      ? renderPeople(shareCents)
      : `<p>Each person pays: <strong id="per-person">${perPerson.toFixed(2)}</strong></p>`;
    result.innerHTML = `<p>Tip: <strong id="tip-amount">${tip.toFixed(2)}</strong></p>
      <p>Total with tip: <strong id="grand-total">${grandTotal.toFixed(2)}</strong></p>
      ${lines}`;
  } catch (error) {
    if (isSharesError(error)) {
      sharesError.textContent = error.message;
      result.innerHTML = '';
      return;
    }
    result.innerHTML = `<p role="alert">${error.message}</p>`;
  }
});
