import { perPersonLabel, readNumber, splitBill, summaryLine } from './calc.js';

const form = document.getElementById('form');
const result = document.getElementById('result');

form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const input = {
      total: readNumber(document.getElementById('total')),
      tipPercent: readNumber(document.getElementById('tip')),
      people: readNumber(document.getElementById('people')),
    };
    const { tip, grandTotal, perPerson } = splitBill(input);
    result.innerHTML = `<p>${summaryLine(input)}</p>
      <p>Tip: <strong id="tip-amount">${tip}</strong></p>
      <p>Total with tip: <strong id="grand-total">${grandTotal}</strong></p>
      <p>${perPersonLabel(input.people)}: <strong id="per-person">${perPerson}</strong></p>`;
  } catch (error) {
    result.innerHTML = `<p role="alert">${error.message}</p>`;
  }
});
