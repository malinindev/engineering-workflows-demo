// Formats the shares of a split as one line per person.
export function formatSplit({ shares }) {
  return shares.map((share, index) => `Person ${index + 1} pays $${share.toFixed(2)}`).join('\n');
}
