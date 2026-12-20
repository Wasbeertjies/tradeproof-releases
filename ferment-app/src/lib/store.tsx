import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { makeId } from './ids';
import type { Batch, BatchInput, LogEntry, Reminder } from './types';

const STORAGE_KEY = 'ferment.batches.v1';

type Store = {
  ready: boolean;
  batches: Batch[];
  getBatch: (id: string) => Batch | undefined;
  createBatch: (input: BatchInput) => Batch;
  updateBatch: (id: string, patch: Partial<BatchInput>) => void;
  deleteBatch: (id: string) => void;
  addLog: (id: string, entry: Omit<LogEntry, 'id' | 'date'> & { date?: string }) => void;
  removeLog: (id: string, logId: string) => void;
  addReminder: (id: string, reminder: Reminder) => void;
  removeReminder: (id: string, reminderId: string) => void;
  /** Replaces or merges all batches (used by backup import). Returns number imported. */
  importBatches: (incoming: Batch[], mode: 'merge' | 'replace') => number;
};

const StoreContext = createContext<Store | null>(null);

export function isBatch(x: unknown): x is Batch {
  if (!x || typeof x !== 'object') return false;
  const b = x as Record<string, unknown>;
  return typeof b.id === 'string' && typeof b.name === 'string' && typeof b.startDate === 'string';
}

function sanitize(b: Batch): Batch {
  return {
    ...b,
    type: b.type ?? 'other',
    status: b.status ?? 'active',
    ingredients: b.ingredients ?? '',
    container: b.container ?? '',
    location: b.location ?? '',
    notes: b.notes ?? '',
    log: Array.isArray(b.log) ? b.log : [],
    reminders: Array.isArray(b.reminders) ? b.reminders : [],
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
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (Array.isArray(parsed)) setBatches(parsed.filter(isBatch).map(sanitize));
        }
      })
      .catch((e) => console.warn('Could not load batches', e))
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(batches)).catch((e) =>
      console.warn('Could not save batches', e),
    );
  }, [batches]);

  const mutate = useCallback((id: string, fn: (b: Batch) => Batch) => {
    setBatches((prev) =>
      prev.map((b) => (b.id === id ? { ...fn(b), updatedAt: new Date().toISOString() } : b)),
    );
  }, []);

  const store = useMemo<Store>(() => {
    const ids = new Set(batches.map((b) => b.id));
    return {
      ready,
      batches,
      getBatch: (id) => batches.find((b) => b.id === id),
      createBatch: (input) => {
        let id = makeId();
        while (ids.has(id)) id = makeId();
        const now = new Date().toISOString();
        const batch: Batch = {
          ...input,
          id,
          log: [{ id: makeId(10), date: now, kind: 'status', text: 'Batch started' }],
          reminders: [],
          createdAt: now,
          updatedAt: now,
        };
        setBatches((prev) => [batch, ...prev]);
        return batch;
      },
      updateBatch: (id, patch) => mutate(id, (b) => ({ ...b, ...patch })),
      deleteBatch: (id) => setBatches((prev) => prev.filter((b) => b.id !== id)),
      addLog: (id, entry) =>
        mutate(id, (b) => ({
          ...b,
          log: [{ ...entry, id: makeId(10), date: entry.date ?? new Date().toISOString() }, ...b.log],
        })),
      removeLog: (id, logId) => mutate(id, (b) => ({ ...b, log: b.log.filter((l) => l.id !== logId) })),
      addReminder: (id, reminder) => mutate(id, (b) => ({ ...b, reminders: [...b.reminders, reminder] })),
      removeReminder: (id, reminderId) =>
        mutate(id, (b) => ({ ...b, reminders: b.reminders.filter((r) => r.id !== reminderId) })),
      importBatches: (incoming, mode) => {
        const clean = incoming.filter(isBatch).map(sanitize);
        if (mode === 'replace') {
          setBatches(clean);
        } else {
          setBatches((prev) => {
            const byId = new Map(prev.map((b) => [b.id, b]));
            for (const b of clean) {
              const existing = byId.get(b.id);
              if (!existing || existing.updatedAt < b.updatedAt) byId.set(b.id, b);
            }
            return [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          });
        }
        return clean.length;
      },
    };
  }, [batches, ready, mutate]);

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
