import { addDays, daysBetween, today } from './dates';

export type Plan = {
  /** yyyy-mm-dd: start date + planned days. */
  refrigerationDate: string;
  /** Days from today until then; negative once it has passed. */
  remaining: number;
  /** "6 days remaining until our planned maturation assessment." */
  countdown: string;
  /** Advice that always puts the batch's condition before the calendar. */
  advice: string;
};

const ASSESS = 'We will assess its condition before refrigeration rather than rely solely on elapsed time.';

export function planFor(startDate: string, plannedDays: number): Plan {
  const refrigerationDate = addDays(startDate, plannedDays);
  const remaining = daysBetween(today(), refrigerationDate);
  const period = `our planned ${plannedDays}-day fermentation period`;
  const days = (n: number) => `${n} day${n === 1 ? '' : 's'}`;

  let countdown: string;
  let advice: string;
  if (remaining > 7) {
    countdown = `${days(remaining)} remaining until our planned maturation assessment.`;
    advice = `We are ${days(plannedDays - remaining)} into ${period}. ${ASSESS}`;
  } else if (remaining > 0) {
    countdown = `${days(remaining)} remaining until our planned maturation assessment.`;
    advice = `We are approaching ${period}. ${ASSESS}`;
  } else if (remaining === 0) {
    countdown = 'Our planned maturation assessment is today.';
    advice = `Today is the end of ${period}. Assess its condition before refrigeration rather than rely solely on elapsed time.`;
  } else {
    countdown = `Our planned maturation assessment was ${days(-remaining)} ago.`;
    advice = `We are ${days(-remaining)} past ${period}. Assess its condition now; elapsed time alone does not show it is ready.`;
  }
  return { refrigerationDate, remaining, countdown, advice };
}
