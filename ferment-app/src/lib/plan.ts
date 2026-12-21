import { addDays, daysBetween, today } from './dates';
import { isEnded, stageFor } from './kinds';
import type { Batch } from './types';

export type Plan = {
  /** e.g. "Proposed refrigeration" or "Proposed end of drying" */
  label: string;
  /** yyyy-mm-dd: start date + planned days. */
  dueDate: string;
  /** Days from today until then; negative once it has passed. */
  remaining: number;
  /** "6 days remaining until our planned maturation assessment." */
  countdown: string;
  /** Advice that always puts the batch's condition before the calendar. */
  advice: string;
};

const days = (n: number) => `${n} day${n === 1 ? '' : 's'}`;

export function planFor(kind: string, startDate: string, plannedDays: number): Plan {
  const stage = stageFor(kind);
  const dueDate = addDays(startDate, plannedDays);
  const remaining = daysBetween(today(), dueDate);
  const period = `our planned ${plannedDays}-day ${stage.period} period`;
  const assess = `We will assess its condition before ${stage.before} rather than rely solely on elapsed time.`;

  let countdown = `${days(remaining)} remaining until our planned maturation assessment.`;
  let advice: string;
  if (remaining > 7) {
    advice = `We are ${days(plannedDays - remaining)} into ${period}. ${assess}`;
  } else if (remaining > 0) {
    advice = `We are approaching ${period}. ${assess}`;
  } else if (remaining === 0) {
    countdown = 'Our planned maturation assessment is today.';
    advice = `Today is the end of ${period}. Assess its condition before ${stage.before} rather than rely solely on elapsed time.`;
  } else {
    countdown = `Our planned maturation assessment was ${days(-remaining)} ago.`;
    advice = `We are ${days(-remaining)} past ${period}. Assess its condition now; elapsed time alone does not show it is ready.`;
  }
  return { label: stage.label, dueDate, remaining, countdown, advice };
}

/** Days until a batch is due, or null if it has no planned period or has finished. */
export function daysUntilDue(b: Batch): number | null {
  if (!b.plannedDays || isEnded(b.status)) return null;
  return daysBetween(today(), addDays(b.startDate, b.plannedDays));
}

/** In-progress order: soonest due first (overdue at the top), then unplanned batches, newest first. */
export function byDue(a: Batch, b: Batch): number {
  const da = daysUntilDue(a);
  const db = daysUntilDue(b);
  if (da !== null && db !== null) return da - db;
  if (da !== null) return -1;
  if (db !== null) return 1;
  return b.startDate.localeCompare(a.startDate);
}

/** Short status for lists: "6 days left", "Due today", "3 days overdue". */
export function dueText(remaining: number): string {
  if (remaining > 0) return `${days(remaining)} left`;
  if (remaining === 0) return 'Due today';
  return `${days(-remaining)} overdue`;
}
