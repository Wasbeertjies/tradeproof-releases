/** Grams of salt for a given weight and percentage. */
export function saltGrams(weightGrams: number, percent: number): number {
  return (weightGrams * percent) / 100;
}

/**
 * Standard homebrew approximation: ABV ≈ (OG − FG) × 131.25.
 * Reasonably accurate below ~12% ABV; it underestimates for strong meads and wines.
 */
export function abv(og: number, fg: number): number {
  return (og - fg) * 131.25;
}

export const cToF = (c: number) => (c * 9) / 5 + 32;
export const fToC = (f: number) => ((f - 32) * 5) / 9;

/** Parses user number input, accepting comma decimals. */
export function num(s: string): number | null {
  const v = parseFloat(s.replace(',', '.'));
  return Number.isFinite(v) ? v : null;
}

export function round(n: number, digits = 1): string {
  return n.toFixed(digits).replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
}
