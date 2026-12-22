# Split the bill

A small web app that splits a restaurant bill between friends. Plain Node 22, no dependencies.

- `src/calc.js`: the calculation, shared by the browser and the tests.
- `src/history.js`: the bill history kept in a Web Storage object, shared by the browser and the tests.
- `src/historyCsv.js`: the CSV of the bill history, shared by the browser and the tests.
- `public/`: the page (`index.html`, `app.js`, `style.css`).
- `server.js`: serves the app on `$PORT` (default 3000). With `DEMO_EMAIL` and `DEMO_PASSWORD`
  set, it asks to sign in first (`public/login.html`).
- `test/fixtures/`: files to try the app with, such as a bill as CSV.

## Commands

- `npm test`: unit tests (`node --test`). Run them after every change.
- `npm start`: the app on http://localhost:3000.

## Rules

- Money is shown with two decimals.
- Every change to `src/calc.js` comes with a test in `test/`.
