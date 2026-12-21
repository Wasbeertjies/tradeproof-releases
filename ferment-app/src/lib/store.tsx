import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { today } from './dates';
import { makeId } from './ids';
import { isEnded, nextRef, STATUSES } from './kinds';
import type { Batch, BatchInput, BatchStatus } from './types';

const STORAGE_KEY = 'ferment.batches.v2';

type BatchPatch = Partial<Omit<Batch, 'id' | 'ref' | 'createdAt'>>;

export type RestoreResult = {
  added: number;
  updated: number;
  /** References in the backup that belong to a different batch on this phone. */
  clashes: string[];
};

type Store = {
  ready: boolean;
  batches: Batch[];
  getBatch: (id: string) => Batch | undefined;
  /** Finds a batch from a scanned or typed reference: "SAU-001", "SAU-001-J02", or an old 8-letter code. */
  findByRef: (ref: string) => Batch | undefined;
  createBatch: (input: BatchInput) => Batch;
  updateBatch: (id: string, patch: BatchPatch) => void;
  setStatus: (id: string, status: BatchStatus) => void;
  deleteBatch: (id: string) => void;
  /** Merges batches from a backup. Never deletes; a batch on both sides keeps the newer copy. */
  restore: (incoming: unknown[]) => RestoreResult;
};

const StoreContext = createContext<Store | null>(null);

function isStoredBatch(x: unknown): x is Batch {
  if (!x || typeof x !== 'object') return false;
  const b = x as Record<string, unknown>;
  return typeof b.id === 'string' && typeof b.name === 'string' && typeof b.startDate === 'string';
}

/** Fills in fields added in later versions, so older saved records keep working. */
function upgrade(stored: Batch[]): Batch[] {
  const refs: string[] = stored.map((b) => b.ref).filter(Boolean);
  // Oldest first, so references are numbered in the order batches were made.
  const oldestFirst = [...stored].sort((a, b) => (a.createdAt ?? '').localeCompare(b.createdAt ?? ''));
  const upgraded = oldestFirst.map((b): Batch => {
    const ref = b.ref || nextRef(b.kind ?? '', refs);
    if (!b.ref) refs.push(ref);
    const status: BatchStatus = STATUSES.includes(b.status) ? b.status : b.endDate ? 'Completed' : 'Fermenting';
    return {
      ...b,
      ref,
      status,
      kind: b.kind ?? '',
      containers: b.containers ?? 1,
      ingredients: b.ingredients ?? '',
      notes: b.notes ?? '',
      photos: b.photos ?? [],
      costs: b.costs ?? [],
      readings: b.readings ?? [],
      diary: b.diary ?? [],
      jars: b.jars ?? {},
      review: b.review ?? { scores: {}, worked: '', didNotWork: '', changeNextTime: '' },
      createdAt: b.createdAt ?? new Date().toISOString(),
      updatedAt: b.updatedAt ?? new Date().toISOString(),
    };
  });
  return upgraded.reverse();
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) setBatches(upgrade(parsed.filter(isStoredBatch)));
      })
      .catch((e) => console.warn('Could not load ferments', e))
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(batches)).catch((e) => console.warn('Could not save ferments', e));
  }, [batches]);

  const updateBatch = useCallback<Store['updateBatch']>((id, patch) => {
    setBatches((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch, updatedAt: new Date().toISOString() } : b)));
  }, []);

  const store = useMemo<Store>(
    () => ({
      ready,
      batches,
      getBatch: (id) => batches.find((b) => b.id === id),
      findByRef: (ref) => {
        const wanted = ref.trim().toUpperCase().replace(/-J\d+$/, '');
        return batches.find((b) => b.ref === wanted || b.id === wanted);
      },
      createBatch: (input) => {
        const now = new Date().toISOString();
        const batch: Batch = {
          ...input,
          id: makeId(),
          ref: nextRef(input.kind, batches.map((b) => b.ref)),
          status: 'Fermenting',
          photos: [],
          costs: [],
          readings: [],
          diary: [],
          jars: {},
          review: { scores: {}, worked: '', didNotWork: '', changeNextTime: '' },
          createdAt: now,
          updatedAt: now,
        };
        setBatches((prev) => [batch, ...prev]);
        return batch;
      },
      updateBatch,
      setStatus: (id, status) => {
        const current = batches.find((b) => b.id === id);
        // Keep the original end date when moving between finished statuses (e.g. Completed → Failed).
        const endDate = isEnded(status) ? (current?.endDate ?? today()) : undefined;
        updateBatch(id, { status, endDate });
      },
      deleteBatch: (id) => setBatches((prev) => prev.filter((b) => b.id !== id)),
      restore: (incoming) => {
        const byId = new Map(batches.map((b) => [b.id, b]));
        const result: RestoreResult = { added: 0, updated: 0, clashes: [] };
        for (const b of upgrade(incoming.filter(isStoredBatch))) {
          const current = byId.get(b.id);
          if (!current) {
            if (batches.some((x) => x.ref === b.ref)) result.clashes.push(b.ref);
            byId.set(b.id, b);
            result.added++;
          } else if (b.updatedAt > current.updatedAt) {
            byId.set(b.id, b);
            result.updated++;
          }
        }
        setBatches([...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
        return result;
      },
    }),
    [batches, ready, updateBatch],
  );

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
