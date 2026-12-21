/** "R 1 234.50" — rand with a space as thousands separator. */
export function formatRand(amount: number): string {
  const [whole, cents] = Math.abs(amount).toFixed(2).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${amount < 0 ? '−' : ''}R ${grouped}.${cents}`;
}

/** Parses typed numbers, accepting a comma as the decimal mark. */
export function parseAmount(text: string): number | null {
  const value = parseFloat(text.replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(value) ? value : null;
}
