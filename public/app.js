import { splitBill } from './calc.js';

const form = document.getElementById('form');
const result = document.getElementById('result');

form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const roundUp = document.getElementById('round-up').checked;
    const { tip, grandTotal, shares, extra } = splitBill({
      total: Number(document.getElementById('total').value),
      tipPercent: Number(document.getElementById('tip').value),
      people: Number(document.getElementById('people').value),
      roundUp,
    });
    const shareItems = shares.map(share => `<li>${share.toFixed(2)}</li>`).join('');
    const extraLine = roundUp ? `<p>Extra collected: <strong id="extra">${extra.toFixed(2)}</strong></p>` : '';
    result.innerHTML = `<p>Tip: <strong id="tip-amount">${tip.toFixed(2)}</strong></p>
      <p>Total with tip: <strong id="grand-total">${grandTotal.toFixed(2)}</strong></p>
      <p>Each person pays:</p>
      <ol id="shares">${shareItems}</ol>
      ${extraLine}`;
  } catch (error) {
    result.innerHTML = `<p role="alert">${error.message}</p>`;
  }
});
