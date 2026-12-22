import { createStoredList, type InputOf } from './stored-list';
import type { Recipe } from './types';

export type RecipeInput = InputOf<Recipe>;

const recipes = createStoredList<Recipe>('ferment.recipes.v1');
export const RecipesProvider = recipes.Provider;
export const useRecipes = recipes.useList;
