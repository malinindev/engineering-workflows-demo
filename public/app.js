// Wires the bill form: calculates the split and offers quick tip buttons.
import { matchQuickTip, quickTips, splitBill } from './calc.js';

const form = document.getElementById('form');
const result = document.getElementById('result');
const tipField = document.getElementById('tip');
const quickTipGroup = document.getElementById('quick-tips');

const quickTipButtons = quickTips.map(quickTip => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = `${quickTip}%`;
  button.addEventListener('click', () => {
    tipField.value = quickTip;
    showPressedQuickTip();
    form.requestSubmit();
  });
  quickTipGroup.append(button);
  return { quickTip, button };
});

function showPressedQuickTip() {
  const pressed = matchQuickTip(tipField.value);
  for (const { quickTip, button } of quickTipButtons) {
    button.setAttribute('aria-pressed', String(quickTip === pressed));
  }
}

tipField.addEventListener('input', showPressedQuickTip);
showPressedQuickTip();
window.addEventListener('pageshow', event => {
  if (event.persisted) setTimeout(showPressedQuickTip, 0);
});

form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const { tip, grandTotal, perPerson } = splitBill({
      total: Number(document.getElementById('total').value),
      tipPercent: Number(tipField.value),
      people: Number(document.getElementById('people').value),
    });
    result.innerHTML = `<p>Tip: <strong id="tip-amount">${tip}</strong></p>
      <p>Total with tip: <strong id="grand-total">${grandTotal}</strong></p>
      <p>Each person pays: <strong id="per-person">${perPerson}</strong></p>`;
  } catch (error) {
    result.innerHTML = `<p role="alert">${error.message}</p>`;
  }
});
