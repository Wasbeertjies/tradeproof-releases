const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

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
 * "5 December 2026": day first, as in South Africa. Written out in full so a
 * label can't be misread in countries that put the month first.
 */
export function formatDate(s: string | undefined): string {
  const d = parseDate(s);
  if (!d) return '—';
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "05/12/2026" for the date input box (dd/mm/yyyy). */
export function toInputDate(s: string): string {
  const d = parseDate(s);
  return d ? `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}` : '';
}

/** Reads a typed dd/mm/yyyy (also d/m/yyyy, or with - or . between). Returns yyyy-mm-dd, or null. */
export function fromInputDate(text: string): string | null {
  const m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(text.trim());
  if (!m) return null;
  const iso = `${m[3]}-${pad(Number(m[2]))}-${pad(Number(m[1]))}`;
  return parseDate(iso) ? iso : null;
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
