import { splitBill } from './calc.js';

const form = document.getElementById('form');
const result = document.getElementById('result');
const photo = document.getElementById('photo');
const receipt = document.getElementById('receipt');

photo.addEventListener('change', async () => {
  const shown = receipt.querySelector('img');
  if (shown) URL.revokeObjectURL(shown.src);
  receipt.replaceChildren();
  const [file] = photo.files;
  if (!file) return;
  const image = new Image();
  image.alt = 'Receipt photo';
  image.src = URL.createObjectURL(file);
  // A shown picture keeps its URL: opening or saving it loads the URL again.
  const readable = await image.decode().then(() => true, () => false);
  // Not a picture the browser can show, or another choice was made while this one was read.
  if (!readable || photo.files[0] !== file) return URL.revokeObjectURL(image.src);
  const line = document.createElement('p');
  line.textContent = `${file.name}, ${image.naturalWidth} × ${image.naturalHeight}`;
  receipt.replaceChildren(image, line);
});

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
