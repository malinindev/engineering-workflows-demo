// Wording for the cash split: turns cashSplit's { step, groups } into the result line.
export function formatCashSplit({ step, groups }) {
  const parts = groups.map(({ people, amount }) =>
    `${people} ${people === 1 ? 'person pays' : 'people pay'} ${amount.toFixed(2)}`);
  return `Pay in cash, in steps of ${step}: ${parts.join(', ')}`;
}
