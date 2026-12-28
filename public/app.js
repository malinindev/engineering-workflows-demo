import { roundUpShare, splitBill } from './calc.js';

const form = document.getElementById('form');
const result = document.getElementById('result');

let lastSplit = null;
let roundUp = false;

function showShare() {
  const perPerson = document.getElementById('per-person');
  const extraTip = document.getElementById('extra-tip');
  if (!roundUp) {
    perPerson.textContent = lastSplit.split.perPerson;
    extraTip.hidden = true;
    return;
  }
  const rounded = roundUpShare(lastSplit.split, lastSplit.people);
  perPerson.textContent = rounded.roundedPerPerson.toFixed(2);
  extraTip.textContent = `Rounding up adds ${rounded.extraTip.toFixed(2)} to the tip.`;
  extraTip.hidden = false;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const people = Number(document.getElementById('people').value);
    const split = splitBill({
      total: Number(document.getElementById('total').value),
      tipPercent: Number(document.getElementById('tip').value),
      people,
    });
    lastSplit = { split, people };
    result.innerHTML = `<p>Tip: <strong id="tip-amount">${split.tip}</strong></p>
      <p>Total with tip: <strong id="grand-total">${split.grandTotal}</strong></p>
      <p>Each person pays: <strong id="per-person"></strong>
        <label class="round-up"><input id="round-up" type="checkbox" ${roundUp ? 'checked' : ''} /> Round up</label></p>
      <p id="extra-tip" hidden></p>`;
    showShare();
  } catch (error) {
    result.innerHTML = `<p role="alert">${error.message}</p>`;
  }
});

result.addEventListener('change', event => {
  if (event.target.id !== 'round-up') return;
  roundUp = event.target.checked;
  showShare();
});
