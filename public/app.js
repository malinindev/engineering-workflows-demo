import { splitBill } from './calc.js';

const form = document.getElementById('form');
const result = document.getElementById('result');
const totalInput = document.getElementById('total');
const tipInput = document.getElementById('tip');
const peopleInput = document.getElementById('people');

const STARTING_VALUES = { total: 100, tip: 10, people: 2 };

function resetForm() {
  totalInput.value = STARTING_VALUES.total;
  tipInput.value = STARTING_VALUES.tip;
  peopleInput.value = STARTING_VALUES.people;
  result.innerHTML = '';
}

resetForm();
document.getElementById('reset').addEventListener('click', resetForm);

form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const { tip, grandTotal, perPerson } = splitBill({
      total: Number(totalInput.value),
      tipPercent: Number(tipInput.value),
      people: Number(peopleInput.value),
    });
    result.innerHTML = `<p>Tip: <strong id="tip-amount">${tip}</strong></p>
      <p>Total with tip: <strong id="grand-total">${grandTotal}</strong></p>
      <p>Each person pays: <strong id="per-person">${perPerson}</strong></p>`;
  } catch (error) {
    result.innerHTML = `<p role="alert">${error.message}</p>`;
  }
});
