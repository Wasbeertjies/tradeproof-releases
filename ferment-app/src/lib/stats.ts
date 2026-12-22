import { isEnded } from './kinds';
import type { Batch } from './types';

export type KindStats = {
  kind: string;
  batches: number;
  finished: number;
  completed: number;
  /** Average "Overall" score of the batches that have one. */
  averageOverall: number | null;
  spent: number;
  /** Total cost ÷ total kg, over batches whose yield was recorded in kg. */
  costPerKg: number | null;
};

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const costOf = (b: Batch) => sum(b.costs.map((c) => c.rand));

/** Figures per kind, most batches first. */
export function statsByKind(batches: Batch[]): KindStats[] {
  const groups = new Map<string, Batch[]>();
  for (const b of batches) {
    const kind = b.kind || 'Other';
    groups.set(kind, [...(groups.get(kind) ?? []), b]);
  }
  return [...groups.entries()]
    .map(([kind, list]) => {
      const scores = list.map((b) => b.review.scores.Overall).filter((s): s is number => s !== undefined);
      const inKg = list.filter((b) => b.yieldAmount && (b.yieldUnit ?? 'kg') === 'kg');
      const kg = sum(inKg.map((b) => b.yieldAmount!));
      return {
        kind,
        batches: list.length,
        finished: list.filter((b) => isEnded(b.status)).length,
        completed: list.filter((b) => b.status === 'Completed').length,
        averageOverall: scores.length ? sum(scores) / scores.length : null,
        spent: sum(list.map(costOf)),
        costPerKg: kg > 0 ? sum(inKg.map(costOf)) / kg : null,
      };
    })
    .sort((a, b) => b.batches - a.batches || a.kind.localeCompare(b.kind));
}

/** The whole register in a few numbers. */
export function totals(batches: Batch[]) {
  const finished = batches.filter((b) => isEnded(b.status));
  const completed = finished.filter((b) => b.status === 'Completed').length;
  return {
    batches: batches.length,
    inProgress: batches.length - finished.length,
    finished: finished.length,
    completed,
    failedOrDiscarded: finished.length - completed,
    /** Completed as % of finished batches; null until something has finished. */
    successPct: finished.length ? (completed / finished.length) * 100 : null,
    spent: sum(batches.map(costOf)),
  };
}
