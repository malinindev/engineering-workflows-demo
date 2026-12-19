import { splitBill } from './calc.js';

const form = document.getElementById('form');
const result = document.getElementById('result');

const formatCents = cents => (cents / 100).toFixed(2);

form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const { tip, total, shares } = splitBill({
      total: Number(document.getElementById('total').value),
      tipPercent: Number(document.getElementById('tip').value),
      people: Number(document.getElementById('people').value),
    });
    const shareItems = shares.map(share => `<li>${formatCents(share)}</li>`).join('');
    result.innerHTML = `<p>Tip: <strong id="tip-amount">${formatCents(tip)}</strong></p>
      <p>Total with tip: <strong id="grand-total">${formatCents(total)}</strong></p>
      <p>Each person pays:</p>
      <ol id="shares">${shareItems}</ol>`;
  } catch (error) {
    result.innerHTML = `<p role="alert">${error.message}</p>`;
  }
});
