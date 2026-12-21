/** The non-empty lines of an ingredient list. */
export function ingredientLines(ingredients: string): string[] {
  return ingredients.split('\n').map((l) => l.trim()).filter(Boolean);
}

/**
 * The weight in grams written at the start of a line such as "1,492 g white cabbage"
 * or "1,5 kg pork". A comma followed by three digits is read as a thousands separator
 * (1,492 = 1492); any other comma as a decimal mark (1,5 = 1.5).
 */
export function gramsIn(line: string): number | null {
  const m = /(\d[\d ,.]*?)\s*(kg|g)\b/i.exec(line);
  if (!m) return null;
  const digits = m[1].replace(/ /g, '');
  const number = /^\d{1,3}(,\d{3})+$/.test(digits) ? digits.replace(/,/g, '') : digits.replace(',', '.');
  const value = Number(number);
  if (!Number.isFinite(value) || value <= 0) return null;
  return m[2].toLowerCase() === 'kg' ? value * 1000 : value;
}

/** Salt as % of the base ingredient's weight, or null if either line is missing or has no weight. */
export function saltPercent(ingredients: string, baseLine?: string, saltLine?: string): number | null {
  const lines = ingredientLines(ingredients);
  if (!baseLine || !saltLine || !lines.includes(baseLine) || !lines.includes(saltLine)) return null;
  const base = gramsIn(baseLine);
  const salt = gramsIn(saltLine);
  return base && salt ? (salt / base) * 100 : null;
}

/** Curing salt worked out against the meat: grams per kg, and nitrite / nitrate in ppm. */
export type CureFigures = { gPerKg: number; nitritePpm: number; nitratePpm: number };

export function cureFigures(
  ingredients: string,
  baseLine?: string,
  cureLine?: string,
  nitritePct = 0,
  nitratePct = 0,
): CureFigures | null {
  const lines = ingredientLines(ingredients);
  if (!baseLine || !cureLine || !lines.includes(baseLine) || !lines.includes(cureLine)) return null;
  const meat = gramsIn(baseLine);
  const cure = gramsIn(cureLine);
  if (!meat || !cure) return null;
  const ratio = cure / meat;
  return { gPerKg: ratio * 1000, nitritePpm: ratio * nitritePct * 10_000, nitratePpm: ratio * nitratePct * 10_000 };
}
