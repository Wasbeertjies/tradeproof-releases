export type BatchStatus = 'active' | 'done' | 'discarded';

export type LogKind = 'note' | 'tasting' | 'ph' | 'gravity' | 'burp' | 'feed' | 'photo' | 'status';

export type LogEntry = {
  id: string;
  /** ISO timestamp */
  date: string;
  kind: LogKind;
  text?: string;
  ph?: number;
  /** Specific gravity reading, e.g. 1.050 */
  gravity?: number;
  /** 1–5 */
  rating?: number;
  photoUri?: string;
};

export type Reminder = {
  id: string;
  title: string;
  /** ISO timestamp of the (first) firing */
  date: string;
  /** If set, repeats every day at the time of `date`. */
  daily?: boolean;
  /** Identifier returned by expo-notifications; absent on web. */
  notificationId?: string;
};

export type Batch = {
  /** Short code printed on the QR label, e.g. "K7Q2MXRA". */
  id: string;
  name: string;
  /** Slug of a guide in src/data/guides.ts, or 'other'. */
  type: string;
  status: BatchStatus;
  /** yyyy-mm-dd */
  startDate: string;
  /** yyyy-mm-dd */
  targetDate?: string;
  /** yyyy-mm-dd, set when marked done/discarded */
  endDate?: string;
  ingredients: string;
  /** Weight of produce (or water for brines), grams */
  weightGrams?: number;
  saltPercent?: number;
  container: string;
  location: string;
  notes: string;
  coverPhotoUri?: string;
  log: LogEntry[];
  reminders: Reminder[];
  createdAt: string;
  updatedAt: string;
};

export type BatchInput = Omit<Batch, 'id' | 'log' | 'reminders' | 'createdAt' | 'updatedAt'>;
