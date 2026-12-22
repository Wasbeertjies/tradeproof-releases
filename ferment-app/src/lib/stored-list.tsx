import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { makeId } from './ids';

/** Every stored record has an id and the time it was last changed. */
type Item = { id: string; name: string; createdAt: string; updatedAt: string };

/** What a form edits: everything except the bookkeeping fields. */
export type InputOf<T extends Item> = Omit<T, 'id' | 'createdAt' | 'updatedAt'>;

export type StoredList<T extends Item> = {
  ready: boolean;
  items: T[];
  get: (id: string) => T | undefined;
  create: (input: InputOf<T>) => T;
  update: (id: string, patch: Partial<InputOf<T>>) => void;
  remove: (id: string) => void;
  /** Merges records from a backup: adds new ones, keeps the newer copy of one on both sides, never deletes. */
  restore: (incoming: unknown[]) => number;
};

/**
 * A list of records kept on the phone under one storage key, sorted by name.
 * Used for recipes, cultures and chambers, which all work the same way.
 * `upgrade` fills in fields added in later versions.
 */
export function createStoredList<T extends Item>(storageKey: string, upgrade: (stored: T) => T = (x) => x) {
  const Context = createContext<StoredList<T> | null>(null);

  const isItem = (x: unknown): x is T => {
    const r = x as Record<string, unknown> | null;
    return !!r && typeof r.id === 'string' && typeof r.name === 'string' && typeof r.updatedAt === 'string';
  };
  const sorted = (list: T[]) => [...list].sort((a, b) => a.name.localeCompare(b.name));

  function Provider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<T[]>([]);
    const [ready, setReady] = useState(false);
    const loaded = useRef(false);

    useEffect(() => {
      AsyncStorage.getItem(storageKey)
        .then((raw) => {
          const parsed: unknown = raw ? JSON.parse(raw) : [];
          if (Array.isArray(parsed)) setItems(sorted(parsed.filter(isItem).map(upgrade)));
        })
        .catch((e) => console.warn(`Could not load ${storageKey}`, e))
        .finally(() => {
          loaded.current = true;
          setReady(true);
        });
    }, []);

    useEffect(() => {
      if (!loaded.current) return;
      AsyncStorage.setItem(storageKey, JSON.stringify(items)).catch((e) => console.warn(`Could not save ${storageKey}`, e));
    }, [items]);

    const value = useMemo<StoredList<T>>(
      () => ({
        ready,
        items,
        get: (id) => items.find((x) => x.id === id),
        create: (input) => {
          const now = new Date().toISOString();
          const item = { ...input, id: makeId(), createdAt: now, updatedAt: now } as T;
          setItems((prev) => sorted([...prev, item]));
          return item;
        },
        update: (id, patch) =>
          setItems((prev) => sorted(prev.map((x) => (x.id === id ? { ...x, ...patch, updatedAt: new Date().toISOString() } : x)))),
        remove: (id) => setItems((prev) => prev.filter((x) => x.id !== id)),
        restore: (incoming) => {
          const merged = new Map(items.map((x) => [x.id, x]));
          let changed = 0;
          for (const x of incoming.filter(isItem).map(upgrade)) {
            const current = merged.get(x.id);
            if (!current || x.updatedAt > current.updatedAt) {
              merged.set(x.id, x);
              changed++;
            }
          }
          setItems(sorted([...merged.values()]));
          return changed;
        },
      }),
      [items, ready],
    );

    return <Context.Provider value={value}>{children}</Context.Provider>;
  }

  function useList(): StoredList<T> {
    const ctx = useContext(Context);
    if (!ctx) throw new Error(`${storageKey} used outside its provider`);
    return ctx;
  }

  return { Provider, useList };
}
