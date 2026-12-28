import { splitBill } from './calc.js';
import { addRecentCalculation, recentEntryText } from './recent.js';

const form = document.getElementById('form');
const result = document.getElementById('result');
const recent = document.getElementById('recent');
const recentList = document.getElementById('recent-list');
const fields = {
  total: document.getElementById('total'),
  tipPercent: document.getElementById('tip'),
  people: document.getElementById('people'),
};

let recentCalculations = [];

function showRecent() {
  recentList.replaceChildren(
    ...recentCalculations.map(entry => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = recentEntryText(entry);
      button.addEventListener('click', () => {
        for (const [name, field] of Object.entries(fields)) field.value = entry[name];
        calculate(entry);
        recentList.querySelector('button')?.focus();
      });
      const item = document.createElement('li');
      item.append(button);
      return item;
    }),
  );
  recent.hidden = recentCalculations.length === 0;
}

function calculate(inputs) {
  try {
    const split = splitBill(inputs);
    const { tip, grandTotal, perPerson } = split;
    result.innerHTML = `<p>Tip: <strong id="tip-amount">${tip}</strong></p>
      <p>Total with tip: <strong id="grand-total">${grandTotal}</strong></p>
      <p>Each person pays: <strong id="per-person">${perPerson}</strong></p>`;
    recentCalculations = addRecentCalculation(recentCalculations, inputs, split);
    showRecent();
  } catch (error) {
    result.innerHTML = `<p role="alert">${error.message}</p>`;
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  calculate({
    total: Number(fields.total.value),
    tipPercent: Number(fields.tipPercent.value),
    people: Number(fields.people.value),
  });
});
