import { splitBill } from './calc.js';

const form = document.getElementById('form');
const result = document.getElementById('result');
const tipInput = document.getElementById('tip');
const quickTipButtons = document.querySelectorAll('[data-tip]');

function showPressedQuickTip() {
  for (const button of quickTipButtons) {
    const pressed = tipInput.value !== '' && Number(button.dataset.tip) === Number(tipInput.value);
    button.setAttribute('aria-pressed', String(pressed));
  }
}

for (const button of quickTipButtons) {
  button.addEventListener('click', () => {
    tipInput.value = button.dataset.tip;
    showPressedQuickTip();
    form.requestSubmit();
  });
}

tipInput.addEventListener('input', showPressedQuickTip);
showPressedQuickTip();

form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const { tip, grandTotal, perPerson } = splitBill({
      total: Number(document.getElementById('total').value),
      tipPercent: Number(tipInput.value),
      people: Number(document.getElementById('people').value),
    });
    result.innerHTML = `<p>Tip: <strong id="tip-amount">${tip}</strong></p>
      <p>Total with tip: <strong id="grand-total">${grandTotal}</strong></p>
      <p>Each person pays: <strong id="per-person">${perPerson}</strong></p>`;
  } catch (error) {
    result.innerHTML = `<p role="alert">${error.message}</p>`;
  }
});
