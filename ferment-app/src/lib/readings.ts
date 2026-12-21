import type { Reading } from './types';

/** The values a reading can hold, with how to show and check each one. */
export const MEASURES = [
  { key: 'weightG', label: 'Weight', unit: 'g', min: 0, max: 100000 },
  { key: 'ph', label: 'pH', unit: '', min: 0, max: 14 },
  { key: 'tempC', label: 'Temperature', unit: '°C', min: -30, max: 120 },
  { key: 'humidity', label: 'Humidity', unit: '% RH', min: 0, max: 100 },
  { key: 'aw', label: 'Water activity', unit: 'aw', min: 0, max: 1 },
  { key: 'gravity', label: 'Gravity', unit: 'SG', min: 0.9, max: 1.2 },
] as const;

export type MeasureKey = (typeof MEASURES)[number]['key'];

export function formatMeasure(key: MeasureKey, value: number): string {
  const m = MEASURES.find((x) => x.key === key)!;
  const digits = key === 'gravity' ? 3 : key === 'aw' ? 2 : key === 'ph' ? 2 : key === 'weightG' ? 0 : 1;
  return `${value.toFixed(digits)}${m.unit ? ` ${m.unit}` : ''}`;
}

/** First and latest reading that has a value for `key`, by date. */
function firstAndLast(readings: Reading[], key: MeasureKey): { first: number; last: number } | null {
  const withValue = readings
    .filter((r) => r[key] !== undefined)
    .sort((a, b) => a.date.localeCompare(b.date));
  if (withValue.length < 2) return null;
  return { first: withValue[0][key]!, last: withValue[withValue.length - 1][key]! };
}

/** Weight lost since the first weighing, as % of the starting weight. */
export function weightLossPercent(readings: Reading[]): number | null {
  const w = firstAndLast(readings, 'weightG');
  if (!w || w.first <= 0) return null;
  return ((w.first - w.last) / w.first) * 100;
}

/** Change in pH since the first reading (negative = more acidic). */
export function phChange(readings: Reading[]): { first: number; last: number } | null {
  return firstAndLast(readings, 'ph');
}

/**
 * Estimated alcohol by volume from first (original) and latest (final) gravity,
 * using the common homebrew formula ABV ≈ (OG − FG) × 131.25.
 */
export function estimatedAbv(readings: Reading[]): { og: number; fg: number; abv: number } | null {
  const g = firstAndLast(readings, 'gravity');
  if (!g) return null;
  return { og: g.first, fg: g.last, abv: (g.first - g.last) * 131.25 };
}
