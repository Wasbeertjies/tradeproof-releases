import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { makeId } from './ids';
import type { Batch, BatchInput } from './types';

const STORAGE_KEY = 'ferment.batches.v2';

type Store = {
  ready: boolean;
  batches: Batch[];
  getBatch: (id: string) => Batch | undefined;
  createBatch: (input: BatchInput) => Batch;
  updateBatch: (id: string, patch: Partial<Omit<Batch, 'id' | 'createdAt'>>) => void;
  deleteBatch: (id: string) => void;
};

const StoreContext = createContext<Store | null>(null);

function isBatch(x: unknown): x is Batch {
  if (!x || typeof x !== 'object') return false;
  const b = x as Record<string, unknown>;
  return typeof b.id === 'string' && typeof b.name === 'string' && typeof b.startDate === 'string';
}

function sanitize(b: Batch): Batch {
  return {
    ...b,
    kind: b.kind ?? '',
    ingredients: b.ingredients ?? '',
    notes: b.notes ?? '',
    photos: Array.isArray(b.photos) ? b.photos : [],
    createdAt: b.createdAt ?? new Date().toISOString(),
    updatedAt: b.updatedAt ?? new Date().toISOString(),
  };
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
        if (Array.isArray(parsed)) setBatches(parsed.filter(isBatch).map(sanitize));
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
      createBatch: (input) => {
        const taken = new Set(batches.map((b) => b.id));
        let id = makeId();
        while (taken.has(id)) id = makeId();
        const now = new Date().toISOString();
        const batch: Batch = { ...input, id, photos: [], createdAt: now, updatedAt: now };
        setBatches((prev) => [batch, ...prev]);
        return batch;
      },
      updateBatch,
      deleteBatch: (id) => setBatches((prev) => prev.filter((b) => b.id !== id)),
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
