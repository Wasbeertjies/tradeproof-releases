export type Batch = {
  /** Short reference printed on the label, e.g. "K7Q2MXRA". */
  id: string;
  name: string;
  /** e.g. "Sourdough", "Sauerkraut" — free text, with quick picks in the form. */
  kind: string;
  /** yyyy-mm-dd */
  startDate: string;
  /** yyyy-mm-dd, set when marked finished */
  endDate?: string;
  ingredients: string;
  notes: string;
  /** Local file URIs, newest first. */
  photos: string[];
  createdAt: string;
  updatedAt: string;
};

export type BatchInput = Pick<Batch, 'name' | 'kind' | 'startDate' | 'ingredients' | 'notes'>;
