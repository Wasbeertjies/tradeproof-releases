import { createStoredList, type InputOf } from './stored-list';
import type { Chamber, ChamberReading } from './types';

export type ChamberInput = InputOf<Chamber>;

export const CHAMBER_TYPES = ['Curing chamber', 'Cheese cave', 'Fridge', 'Fermentation box', 'Other'];

const chambers = createStoredList<Chamber>('ferment.chambers.v1', (c) => ({ ...c, readings: c.readings ?? [] }));
export const ChambersProvider = chambers.Provider;
export const useChambers = chambers.useList;

/** "+1.5" / "−4.0": how far a reading is from the target, or '' when there is no target. */
function offset(value: number | undefined, target: number | undefined): string {
  if (value === undefined || target === undefined) return '';
  const d = value - target;
  return ` (${d >= 0 ? '+' : '−'}${Math.abs(d).toFixed(1)} vs target)`;
}

/** "12.5 °C (+0.5 vs target) · 78% RH (−2.0 vs target)" */
export function readingText(r: ChamberReading, c: Chamber): string {
  const parts = [];
  if (r.tempC !== undefined) parts.push(`${r.tempC.toFixed(1)} °C${offset(r.tempC, c.targetTempC)}`);
  if (r.humidity !== undefined) parts.push(`${r.humidity.toFixed(0)}% RH${offset(r.humidity, c.targetHumidity)}`);
  return parts.join(' · ');
}
