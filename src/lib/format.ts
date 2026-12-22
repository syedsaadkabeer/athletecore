// "3000.00" from the database becomes "Rs 3,000". The space never breaks onto a new line.
export function rs(amount: number | string) {
  const n = Number(amount);
  return `Rs\u00a0${n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
}
