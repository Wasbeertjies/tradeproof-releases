import { addDays, daysBetween, today } from './dates';
import type { Culture } from './types';

/** "Fed 2 days ago · next feed in 1 day", or "Not fed yet". */
export function feedingStatus(c: Culture): { text: string; overdue: boolean } {
  const last = c.feedings[c.feedings.length - 1];
  if (!last) return { text: 'No feedings logged yet', overdue: false };
  const ago = daysBetween(last.date, today());
  const fed = ago === 0 ? 'Fed today' : `Fed ${ago} day${ago === 1 ? '' : 's'} ago`;
  if (!c.feedEveryDays) return { text: fed, overdue: false };
  const due = daysBetween(today(), addDays(last.date, c.feedEveryDays));
  if (due > 0) return { text: `${fed} · next feed in ${due} day${due === 1 ? '' : 's'}`, overdue: false };
  if (due === 0) return { text: `${fed} · feed today`, overdue: false };
  return { text: `${fed} · feed ${-due} day${due === -1 ? '' : 's'} overdue`, overdue: true };
}
