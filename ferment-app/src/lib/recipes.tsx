import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { makeId } from './ids';
import type { Recipe } from './types';

const STORAGE_KEY = 'ferment.recipes.v1';

/** What the recipe form edits: everything except the bookkeeping fields. */
export type RecipeInput = Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>;

type Recipes = {
  ready: boolean;
  recipes: Recipe[];
  getRecipe: (id: string) => Recipe | undefined;
  createRecipe: (input: RecipeInput) => Recipe;
  updateRecipe: (id: string, input: Partial<RecipeInput>) => void;
  deleteRecipe: (id: string) => void;
  /** Merges recipes from a backup; same rules as batches. Returns how many were added or updated. */
  restoreRecipes: (incoming: unknown[]) => number;
};

const RecipesContext = createContext<Recipes | null>(null);

function isRecipe(x: unknown): x is Recipe {
  if (!x || typeof x !== 'object') return false;
  const r = x as Record<string, unknown>;
  return typeof r.id === 'string' && typeof r.name === 'string' && typeof r.updatedAt === 'string';
}

const byName = (a: Recipe, b: Recipe) => a.name.localeCompare(b.name);

export function RecipesProvider({ children }: { children: ReactNode }) {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        const parsed: unknown = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) setRecipes(parsed.filter(isRecipe).sort(byName));
      })
      .catch((e) => console.warn('Could not load recipes', e))
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(recipes)).catch((e) => console.warn('Could not save recipes', e));
  }, [recipes]);

  const value = useMemo<Recipes>(
    () => ({
      ready,
      recipes,
      getRecipe: (id) => recipes.find((r) => r.id === id),
      createRecipe: (input) => {
        const now = new Date().toISOString();
        const recipe: Recipe = { ...input, id: makeId(), createdAt: now, updatedAt: now };
        setRecipes((prev) => [...prev, recipe].sort(byName));
        return recipe;
      },
      updateRecipe: (id, input) =>
        setRecipes((prev) =>
          prev.map((r) => (r.id === id ? { ...r, ...input, updatedAt: new Date().toISOString() } : r)).sort(byName),
        ),
      deleteRecipe: (id) => setRecipes((prev) => prev.filter((r) => r.id !== id)),
      restoreRecipes: (incoming) => {
        const merged = new Map(recipes.map((r) => [r.id, r]));
        let changed = 0;
        for (const r of incoming.filter(isRecipe)) {
          const current = merged.get(r.id);
          if (!current || r.updatedAt > current.updatedAt) {
            merged.set(r.id, r);
            changed++;
          }
        }
        setRecipes([...merged.values()].sort(byName));
        return changed;
      },
    }),
    [recipes, ready],
  );

  return <RecipesContext.Provider value={value}>{children}</RecipesContext.Provider>;
}

export function useRecipes(): Recipes {
  const ctx = useContext(RecipesContext);
  if (!ctx) throw new Error('useRecipes must be used inside RecipesProvider');
  return ctx;
}
