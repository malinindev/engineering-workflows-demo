import { formatSplitLine, splitBill } from './calc.js';

const COPIED_LABEL_MS = 2000;
const COPY_LABEL = 'Copy result';
const COPIED_LABEL = 'Copied';
const COPIED_ANNOUNCEMENT = 'Result copied';
const COPY_FAILED_MESSAGE = 'Could not copy. Select the result and copy it by hand.';

const form = document.getElementById('form');
const result = document.getElementById('result');
const copyContainer = document.getElementById('copy');
const copyButton = document.getElementById('copy-button');
const copyStatus = document.getElementById('copy-status');

let copyLine = null;
let latestAttempt = 0;
let copiedTimer = null;
let statusTimer = null;

function resetCopy() {
  latestAttempt += 1;
  clearTimeout(copiedTimer);
  clearTimeout(statusTimer);
  copyLine = null;
  copyButton.textContent = COPY_LABEL;
  copyStatus.textContent = '';
  copyStatus.classList.remove('visually-hidden');
  copyContainer.hidden = true;
}

function showCopyStatus(text, { hidden }) {
  copyStatus.classList.toggle('visually-hidden', hidden);
  copyStatus.textContent = '';
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => {
    copyStatus.textContent = text;
  }, 50);
}

function showCopied() {
  copyButton.textContent = COPIED_LABEL;
  showCopyStatus(COPIED_ANNOUNCEMENT, { hidden: true });
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => {
    copyButton.textContent = COPY_LABEL;
    copyStatus.textContent = '';
  }, COPIED_LABEL_MS);
}

function showCopyFailed() {
  clearTimeout(copiedTimer);
  copyButton.textContent = COPY_LABEL;
  showCopyStatus(COPY_FAILED_MESSAGE, { hidden: false });
}

copyButton.addEventListener('click', async () => {
  latestAttempt += 1;
  const attempt = latestAttempt;
  const isLatest = () => attempt === latestAttempt;
  clearTimeout(statusTimer);
  copyStatus.textContent = '';
  try {
    await navigator.clipboard.writeText(copyLine);
  } catch {
    if (isLatest()) showCopyFailed();
    return;
  }
  if (isLatest()) showCopied();
});

form.addEventListener('submit', event => {
  event.preventDefault();
  resetCopy();
  try {
    const input = {
      total: Number(document.getElementById('total').value),
      tipPercent: Number(document.getElementById('tip').value),
      people: Number(document.getElementById('people').value),
    };
    const { tip, grandTotal, perPerson } = splitBill(input);
    result.innerHTML = `<p>Tip: <strong id="tip-amount">${tip}</strong></p>
      <p>Total with tip: <strong id="grand-total">${grandTotal}</strong></p>
      <p>Each person pays: <strong id="per-person">${perPerson}</strong></p>`;
    copyLine = formatSplitLine(input);
    copyContainer.hidden = copyLine === null;
  } catch (error) {
    result.innerHTML = `<p role="alert">${error.message}</p>`;
  }
});
