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

/** A dated note of something done or seen, e.g. "Topped up brine". */
export type DiaryEntry = { id: string; date: string; text: string };

export type JarState = 'Full' | 'Opened' | 'Finished' | 'Given away';

/** One labelled container of a batch, keyed by its reference, e.g. "SAU-001-J02". */
export type Jar = { state: JarState; place: string };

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
  /** The starter or culture used, if any. */
  cultureId?: string;
  /** Where the batch is kept, if in a logged chamber. */
  chamberId?: string;
  /** Charcuterie: the meat line the cure is worked from. */
  cureBaseLine?: string;
  /** Charcuterie: the curing salt line, e.g. "4 g Prague Powder #1". */
  cureLine?: string;
  /** Sodium nitrite in the curing salt, % as printed on the packet. */
  cureNitritePct?: number;
  /** Sodium nitrate in the curing salt, % (Cure #2 type only). */
  cureNitratePct?: number;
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
  diary: DiaryEntry[];
  /** Jar stock by container reference; a jar not listed here is Full. */
  jars: Record<string, Jar>;
  createdAt: string;
  updatedAt: string;
};

/** The fields the new/edit form controls. */
export type BatchInput = Pick<
  Batch,
  'name' | 'kind' | 'startDate' | 'containers' | 'ingredients' | 'plannedDays' | 'notes' | 'cultureId' | 'chamberId' | RecipeLines
>;

/** The marked ingredient lines and cure strength, shared by batches and recipes. */
export type RecipeLines = 'saltBaseLine' | 'saltLine' | 'cureBaseLine' | 'cureLine' | 'cureNitritePct' | 'cureNitratePct';

/** A dated note, e.g. a starter feeding "50 g flour, 50 g water". */
export type LogEntry = { id: string; date: string; text: string };

/** A living culture kept going between batches: sourdough starter, SCOBY, kefir grains… */
export type Culture = {
  id: string;
  name: string;
  type: string;
  /** Feed every this many days; leave out if not on a schedule. */
  feedEveryDays?: number;
  notes: string;
  /** Oldest first. */
  feedings: LogEntry[];
  createdAt: string;
  updatedAt: string;
};

/** Temperature and humidity of a chamber at one time. */
export type ChamberReading = { id: string; date: string; tempC?: number; humidity?: number; note?: string };

/** A curing chamber, cheese cave or fridge, logged on its own. */
export type Chamber = {
  id: string;
  name: string;
  type: string;
  targetTempC?: number;
  /** % relative humidity */
  targetHumidity?: number;
  notes: string;
  /** Oldest first. */
  readings: ChamberReading[];
  createdAt: string;
  updatedAt: string;
};

/** A proven method to start new batches from. */
export type Recipe = Pick<Batch, 'id' | 'name' | 'kind' | 'ingredients' | 'plannedDays' | 'notes' | 'createdAt' | 'updatedAt' | RecipeLines> & {
  /** Step-by-step method, one step per line. */
  method: string;
  /** The batch it was saved from, e.g. "SAU-003". */
  fromRef?: string;
};
