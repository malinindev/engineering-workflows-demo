# Split the bill

A small web app that splits a restaurant bill between friends. Plain Node 22, no dependencies.

- `src/calc.js`: the calculation, shared by the browser and the tests.
- `public/`: the page (`index.html`, `app.js`, `style.css`) and `result-text.js`, a pure helper that turns the result lines into clipboard text (tested with `node --test`).
- `server.js`: serves the app on `$PORT` (default 3000).

## Commands

- `npm test`: unit tests (`node --test`). Run them after every change.
- `npm start`: the app on http://localhost:3000.

## Rules

- Money is shown with two decimals.
- Every change to `src/calc.js` comes with a test in `test/`.
