import { containerRefs } from './kinds';
import type { Batch, Jar } from './types';

/** A jar with no record yet is full and has no storage place noted. */
export const EMPTY_JAR: Jar = { state: 'Full', place: '' };

export function jarOf(batch: Batch, ref: string): Jar {
  return batch.jars[ref] ?? EMPTY_JAR;
}

/** Jars still on hand: full or opened. */
export function jarsLeft(batch: Batch): number {
  return containerRefs(batch.ref, batch.containers).filter((ref) => ['Full', 'Opened'].includes(jarOf(batch, ref).state)).length;
}
