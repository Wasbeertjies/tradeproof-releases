const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function pad(n: number) {
  return String(n).padStart(2, '0');
}

/** Local calendar date as yyyy-mm-dd. */
export function toDateString(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function today(): string {
  return toDateString(new Date());
}

/** Parses yyyy-mm-dd as a local date. Returns null when invalid. */
export function parseDate(s: string | undefined): Date | null {
  if (!s) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (d.getMonth() !== Number(m[2]) - 1) return null;
  return d;
}

export function addDays(s: string, days: number): string {
  const d = parseDate(s) ?? new Date();
  d.setDate(d.getDate() + days);
  return toDateString(d);
}

/** Whole calendar days from a to b. */
export function daysBetween(a: string, b: string): number {
  const da = parseDate(a);
  const db = parseDate(b);
  if (!da || !db) return 0;
  // Use UTC noon of each calendar date so daylight-saving changes can't shift the count.
  const ua = Date.UTC(da.getFullYear(), da.getMonth(), da.getDate());
  const ub = Date.UTC(db.getFullYear(), db.getMonth(), db.getDate());
  return Math.round((ub - ua) / 86_400_000);
}

/**
 * "20 Dec 2026". Fixed English format so a label reads the same on every phone
 * and can't be confused between day/month and month/day countries.
 */
export function formatDate(s: string | undefined): string {
  const d = parseDate(s);
  if (!d) return '—';
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** How long it has been (or was) fermenting, e.g. "12 days". */
export function fermentAge(startDate: string, endDate?: string): string {
  const n = Math.max(0, daysBetween(startDate, endDate ?? today()));
  if (n === 0) return 'Started today';
  if (n < 14) return `${n} day${n === 1 ? '' : 's'}`;
  const weeks = Math.floor(n / 7);
  const rest = n % 7;
  return `${n} days (${weeks} wk${rest ? ` ${rest} d` : ''})`;
}
