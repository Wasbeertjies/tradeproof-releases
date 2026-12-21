export type BatchStatus =
  | 'Planned'
  | 'Preparing'
  | 'Fermenting'
  | 'Curing'
  | 'Drying'
  | 'Smoking'
  | 'Ageing'
  | 'Conditioning'
  | 'Refrigerated'
  | 'Completed'
  | 'On hold'
  | 'Requires investigation'
  | 'Failed'
  | 'Discarded';

export type ScoreKey = 'Flavour' | 'Aroma' | 'Texture' | 'Appearance' | 'Acidity' | 'Salt balance' | 'Complexity' | 'Overall';

/** Sensory evaluation. Deliberately separate from any safety judgement. */
export type Review = {
  /** 1–10 per characteristic; missing = not scored. */
  scores: Partial<Record<ScoreKey, number>>;
  worked: string;
  didNotWork: string;
  changeNextTime: string;
  makeAgain?: boolean;
};

export type CostItem = {
  id: string;
  item: string;
  /** Rand, as entered by the user. */
  rand: number;
};

/** One dated set of measurements. Every value is optional: record what you measured. */
export type Reading = {
  id: string;
  /** yyyy-mm-dd */
  date: string;
  weightG?: number;
  ph?: number;
  tempC?: number;
  /** Relative humidity, % */
  humidity?: number;
  /** Water activity, 0–1 */
  aw?: number;
  /** Specific gravity, e.g. 1.050 */
  gravity?: number;
  note?: string;
};

export type Batch = {
  /** Internal key; never shown as the batch reference. */
  id: string;
  /** Batch reference, e.g. "SAU-001". Fixed once created, because labels carry it. */
  ref: string;
  name: string;
  /** e.g. "Sauerkraut"; decides the reference prefix. */
  kind: string;
  status: BatchStatus;
  /** yyyy-mm-dd */
  startDate: string;
  /** yyyy-mm-dd, set when the status becomes Completed, Failed or Discarded. */
  endDate?: string;
  /** Number of jars/bottles; each gets its own label, e.g. SAU-001-J01. */
  containers: number;
  ingredients: string;
  /** Planned days before refrigeration / maturation assessment. */
  plannedDays?: number;
  /** Ingredient line whose weight the salt % is worked from, e.g. "1,492 g white cabbage". */
  saltBaseLine?: string;
  /** Ingredient line holding the salt, e.g. "30 g sea salt". */
  saltLine?: string;
  notes: string;
  /** Local file URIs, newest first. */
  photos: string[];
  costs: CostItem[];
  /** Finished yield, e.g. 2.4 with unit "kg". */
  yieldAmount?: number;
  yieldUnit?: string;
  review: Review;
  /** Measurements over time, oldest first. */
  readings: Reading[];
  createdAt: string;
  updatedAt: string;
};

/** The fields the new/edit form controls. */
export type BatchInput = Pick<
  Batch,
  'name' | 'kind' | 'startDate' | 'containers' | 'ingredients' | 'plannedDays' | 'saltBaseLine' | 'saltLine' | 'notes'
>;
