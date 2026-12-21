import type { BatchStatus, ScoreKey } from './types';

export type Kind = { name: string; code: string };

/**
 * Kinds offered in the form, grouped by category, with the prefix used in
 * batch references. Names and codes already in use must never change:
 * saved batches store the name, and printed labels carry the code.
 */
export const KIND_GROUPS: { category: string; kinds: Kind[] }[] = [
  {
    category: 'Vegetables & fruit',
    kinds: [
      { name: 'Sauerkraut', code: 'SAU' },
      { name: 'Kimchi', code: 'KIM' },
      { name: 'Pickles', code: 'PIC' },
      { name: 'Fermented peppers', code: 'PEP' },
      { name: 'Hot sauce', code: 'HOT' },
      { name: 'Fermented garlic', code: 'GAR' },
      { name: 'Preserved lemons', code: 'LEM' },
      { name: 'Fermented vegetables', code: 'VEG' },
    ],
  },
  {
    category: 'Preserves',
    kinds: [
      { name: 'Vinegar pickles', code: 'VPK' },
      { name: 'Jam', code: 'JAM' },
      { name: 'Chutney', code: 'CHU' },
      { name: 'Bottled fruit', code: 'BOT' },
      { name: 'Dried foods', code: 'DRY' },
      { name: 'Vinegar', code: 'VIN' },
      { name: 'Mustard', code: 'MUS' },
    ],
  },
  {
    category: 'Charcuterie',
    kinds: [
      { name: 'Biltong', code: 'BIL' },
      { name: 'Droëwors', code: 'DRO' },
      { name: 'Salami', code: 'SAL' },
      { name: 'Chorizo', code: 'CHO' },
      { name: 'Prosciutto', code: 'PRO' },
      { name: 'Pancetta', code: 'PAN' },
      { name: 'Coppa', code: 'COP' },
      { name: 'Guanciale', code: 'GUA' },
      { name: 'Bresaola', code: 'BRE' },
      { name: 'Bacon', code: 'BAC' },
      { name: 'Pastrami', code: 'PAS' },
      { name: 'Sausages', code: 'SSG' },
    ],
  },
  {
    category: 'Cheese & dairy',
    kinds: [
      { name: 'Cheddar', code: 'CHD' },
      { name: 'Gouda', code: 'GOU' },
      { name: 'Parmesan-style', code: 'PAR' },
      { name: 'Mozzarella', code: 'MOZ' },
      { name: 'Camembert', code: 'CAM' },
      { name: 'Brie', code: 'BRI' },
      { name: 'Blue cheese', code: 'BLU' },
      { name: 'Feta', code: 'FET' },
      { name: 'Halloumi', code: 'HAL' },
      { name: 'Ricotta', code: 'RIC' },
      { name: 'Cream cheese', code: 'CRC' },
      { name: 'Cottage cheese', code: 'COT' },
      { name: 'Cheese', code: 'CHE' },
      { name: 'Cultured butter', code: 'BUT' },
      { name: 'Ghee', code: 'GHE' },
      { name: 'Yoghurt', code: 'YOG' },
      { name: 'Kefir', code: 'KEF' },
      { name: 'Crème fraîche', code: 'CRF' },
    ],
  },
  {
    category: 'Drinks',
    kinds: [
      { name: 'Kombucha', code: 'KOM' },
      { name: 'Water kefir', code: 'WKF' },
      { name: 'Ginger beer', code: 'GIN' },
      { name: 'Fruit soda', code: 'SOD' },
      { name: 'Cider', code: 'CID' },
      { name: 'Pear cider', code: 'PRY' },
      { name: 'Fruit wine', code: 'FWN' },
      { name: 'Wine', code: 'WIN' },
      { name: 'Mead', code: 'MEA' },
      { name: 'Beer', code: 'BEE' },
    ],
  },
  {
    category: 'Bread',
    kinds: [
      { name: 'Sourdough', code: 'SOU' },
      { name: 'Sourdough bread', code: 'BRD' },
      { name: 'Pizza dough', code: 'PIZ' },
      { name: 'Preferment', code: 'PRE' },
    ],
  },
  {
    category: 'Koji, soy & fish',
    kinds: [
      { name: 'Miso', code: 'MIS' },
      { name: 'Koji', code: 'KOJ' },
      { name: 'Tempeh', code: 'TEM' },
      { name: 'Natto', code: 'NAT' },
      { name: 'Soy sauce', code: 'SOY' },
      { name: 'Fish sauce', code: 'FSH' },
    ],
  },
];

export const KINDS: Kind[] = KIND_GROUPS.flatMap((g) => g.kinds);

export function categoryOf(kind: string): string | undefined {
  return KIND_GROUPS.find((g) => g.kinds.some((k) => k.name === kind))?.category;
}

/** How the end of a batch is described, which depends on what is being made. */
export type Stage = { label: string; period: string; before: string };

const STAGES: Record<string, Stage> = {
  Charcuterie: { label: 'Proposed end of drying', period: 'drying', before: 'taking it out of the drying chamber' },
  'Cheese & dairy': { label: 'Proposed end of ageing', period: 'ageing', before: 'ending the ageing' },
  Drinks: { label: 'Proposed bottling', period: 'fermentation', before: 'bottling' },
  Bread: { label: 'Proposed bake', period: 'fermentation', before: 'baking' },
};
const REFRIGERATION: Stage = { label: 'Proposed refrigeration', period: 'fermentation', before: 'refrigeration' };
/** Dairy that is fermented, not aged. */
const FERMENTED_DAIRY = ['Yoghurt', 'Kefir', 'Crème fraîche', 'Cultured butter'];

export function stageFor(kind: string): Stage {
  if (FERMENTED_DAIRY.includes(kind)) return REFRIGERATION;
  return STAGES[categoryOf(kind) ?? ''] ?? REFRIGERATION;
}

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
