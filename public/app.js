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
    });
    result.innerHTML = `<p>Tip: <strong id="tip-amount">${tip}</strong></p>
      <p>Total with tip: <strong id="grand-total">${grandTotal}</strong></p>
      <p>Each person pays: <strong id="per-person">${perPerson}</strong></p>`;
  } catch (error) {
    result.innerHTML = `<p role="alert">${error.message}</p>`;
  }
});

for (const button of document.querySelectorAll('.quick-tip')) {
  button.addEventListener('click', () => {
    document.getElementById('tip').value = button.dataset.tip;
    form.requestSubmit();
  });
}
