import type { BatchStatus, ScoreKey } from './types';

/** Kinds offered in the form, with the prefix used in batch references. */
export const KINDS: { name: string; code: string }[] = [
  { name: 'Sauerkraut', code: 'SAU' },
  { name: 'Kimchi', code: 'KIM' },
  { name: 'Pickles', code: 'PIC' },
  { name: 'Preserved lemons', code: 'LEM' },
  { name: 'Hot sauce', code: 'HOT' },
  { name: 'Sourdough', code: 'SOU' },
  { name: 'Kombucha', code: 'KOM' },
  { name: 'Kefir', code: 'KEF' },
  { name: 'Ginger beer', code: 'GIN' },
  { name: 'Cider', code: 'CID' },
  { name: 'Mead', code: 'MEA' },
  { name: 'Vinegar', code: 'VIN' },
  { name: 'Cheese', code: 'CHE' },
  { name: 'Biltong', code: 'BIL' },
  { name: 'Bacon', code: 'BAC' },
  { name: 'Salami', code: 'SAL' },
];

const OTHER_CODE = 'FER';

export function kindCode(kind: string): string {
  return KINDS.find((k) => k.name === kind)?.code ?? OTHER_CODE;
}

/** Next free reference for a kind, e.g. "SAU-003" when SAU-001 and SAU-002 exist. */
export function nextRef(kind: string, existingRefs: string[]): string {
  const code = kindCode(kind);
  const used = existingRefs
    .map((ref) => new RegExp(`^${code}-(\\d+)$`).exec(ref))
    .map((m) => (m ? Number(m[1]) : 0));
  const next = Math.max(0, ...used) + 1;
  return `${code}-${String(next).padStart(3, '0')}`;
}

/** "SAU-001-J01" … one per container. A single container uses the batch reference alone. */
export function containerRefs(ref: string, containers: number): string[] {
  if (containers <= 1) return [ref];
  return Array.from({ length: containers }, (_, i) => `${ref}-J${String(i + 1).padStart(2, '0')}`);
}

export const STATUSES: BatchStatus[] = [
  'Planned',
  'Preparing',
  'Fermenting',
  'Curing',
  'Drying',
  'Smoking',
  'Ageing',
  'Conditioning',
  'Refrigerated',
  'On hold',
  'Requires investigation',
  'Completed',
  'Failed',
  'Discarded',
];

/** Statuses that end a batch: it moves to the Finished list and gets an end date. */
export const ENDED_STATUSES: BatchStatus[] = ['Completed', 'Failed', 'Discarded'];

export function isEnded(status: BatchStatus): boolean {
  return ENDED_STATUSES.includes(status);
}

export const SCORE_KEYS: ScoreKey[] = ['Flavour', 'Aroma', 'Texture', 'Appearance', 'Acidity', 'Salt balance', 'Complexity', 'Overall'];
