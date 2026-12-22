import { createStoredList, type InputOf } from './stored-list';
import type { Culture } from './types';

export type CultureInput = InputOf<Culture>;

export const CULTURE_TYPES = ['Sourdough starter', 'Kombucha SCOBY', 'Milk kefir grains', 'Water kefir grains', 'Ginger bug', 'Other'];

const cultures = createStoredList<Culture>('ferment.cultures.v1', (c) => ({ ...c, feedings: c.feedings ?? [] }));
export const CulturesProvider = cultures.Provider;
export const useCultures = cultures.useList;
