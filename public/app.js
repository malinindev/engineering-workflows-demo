import { QUICK_TIP_PERCENTS, findQuickTipPercent, splitBill } from './calc.js';

const form = document.getElementById('form');
const result = document.getElementById('result');
const tipField = document.getElementById('tip');
const quickTips = document.getElementById('quick-tips');

const quickTipButtons = QUICK_TIP_PERCENTS.map(percent => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = `${percent}%`;
  button.addEventListener('click', () => {
    tipField.value = percent;
    markPressedQuickTip();
    form.requestSubmit();
  });
  quickTips.append(button);
  return { percent, button };
});

function markPressedQuickTip() {
  const pressedPercent = findQuickTipPercent(tipField.value);
  for (const { percent, button } of quickTipButtons) {
    button.setAttribute('aria-pressed', String(percent === pressedPercent));
  }
}

tipField.addEventListener('input', markPressedQuickTip);
// pageshow also fires when the browser restores the field on Back, rebuilt or from its cache.
window.addEventListener('pageshow', markPressedQuickTip);
markPressedQuickTip();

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
