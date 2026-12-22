/** Pure maths for the Calculators screen. Weights in grams, volumes in litres. */

/** Salt for a weight of vegetables (or anything) at a given %. */
export function saltFor(weightG: number, percent: number): number {
  return (weightG * percent) / 100;
}

/**
 * Salt for a brine. Recipes mean one of two things by "a 3% brine":
 * salt as % of the water, or salt as % of the finished brine (water + salt).
 * 1 ml of water weighs 1 g.
 */
export function brineSalt(waterMl: number, percent: number): { ofWater: number; ofBrine: number } {
  return { ofWater: (waterMl * percent) / 100, ofBrine: percent < 100 ? (waterMl * percent) / (100 - percent) : NaN };
}

/** Equilibrium cure: every amount is a % of the meat's weight. */
export function equilibriumCure(meatG: number, saltPct: number, sugarPct: number, curePct: number, nitritePct: number) {
  const cureG = (meatG * curePct) / 100;
  return {
    saltG: (meatG * saltPct) / 100,
    sugarG: (meatG * sugarPct) / 100,
    cureG,
    nitritePpm: meatG > 0 ? (cureG / meatG) * nitritePct * 10_000 : 0,
  };
}

/** Sourdough totals, counting the flour and water inside the starter. */
export function doughFigures(flourG: number, waterG: number, starterG: number, starterHydrationPct: number, saltG: number) {
  const starterFlour = (starterG * 100) / (100 + starterHydrationPct);
  const totalFlour = flourG + starterFlour;
  const totalWater = waterG + (starterG - starterFlour);
  return {
    totalFlour,
    totalWater,
    hydrationPct: totalFlour > 0 ? (totalWater / totalFlour) * 100 : 0,
    saltPct: totalFlour > 0 ? (saltG / totalFlour) * 100 : 0,
    /** Starter as % of the added flour (baker's percentage). */
    starterPct: flourG > 0 ? (starterG / flourG) * 100 : 0,
  };
}

/**
 * Honey for a mead's starting gravity. Uses the common rule of thumb that honey adds
 * about 35 gravity points per pound per US gallon (≈ 292 points per kg per litre).
 * Honey varies, so measure the gravity once mixed.
 */
export function honeyFor(litres: number, targetGravity: number): number {
  const points = (targetGravity - 1) * 1000;
  return points > 0 ? (points * litres) / 292 : 0;
}
