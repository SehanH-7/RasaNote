import AsyncStorage from '@react-native-async-storage/async-storage';
import { z, type ZodType } from 'zod';

import type { RecipeSummary } from '@/features/recipes/types';

/**
 * Saves favourites with AsyncStorage, which is not encrypted. That is fine for
 * recipes, but login tokens must stay in SecureStore (see tokenStorage.ts).
 */

/** Only what a recipe card needs. The schema drops everything else. */
const favouriteSchema: ZodType<RecipeSummary> = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  imageUrl: z.string().nullable(),
  category: z.string().nullable(),
  origin: z.string().nullable(),
});

/** Each account has its own key, so accounts on one phone never share favourites. */
const keyFor = (userId: number) => `rasanote.favourites.${userId}`;

let lastTask: Promise<unknown> = Promise.resolve();

/**
 * Runs storage tasks one at a time. Without this, two quick taps could both read
 * the old list, and the second save would undo the first.
 */
function inOrder<T>(task: () => Promise<T>): Promise<T> {
  const result = lastTask.then(task);
  lastTask = result.catch(() => {});
  return result;
}

/** Damaged text becomes an empty list, and damaged items are skipped. */
function parseFavourites(saved: string | null): RecipeSummary[] {
  let items: unknown;
  try {
    items = JSON.parse(saved ?? '[]');
  } catch {
    return [];
  }
  if (!Array.isArray(items)) {
    return [];
  }
  return items.flatMap((item) => {
    const result = favouriteSchema.safeParse(item);
    return result.success ? [result.data] : [];
  });
}

/** Fails if the phone's storage cannot be read, which is different from an empty list. */
async function read(userId: number): Promise<RecipeSummary[]> {
  return parseFavourites(await AsyncStorage.getItem(keyFor(userId)));
}

/**
 * Changes the saved list and returns the new one. If reading fails, nothing is
 * written, so favourites we could not read are never replaced.
 */
function update(userId: number, change: (favourites: RecipeSummary[]) => RecipeSummary[]) {
  return inOrder(async () => {
    const favourites = change(await read(userId));
    await AsyncStorage.setItem(keyFor(userId), JSON.stringify(favourites));
    return favourites;
  });
}

export function loadFavourites(userId: number): Promise<RecipeSummary[]> {
  return inOrder(() => read(userId));
}

/** Newest first. Adding the same recipe again does not create a second copy. */
export function addFavourite(userId: number, recipe: RecipeSummary): Promise<RecipeSummary[]> {
  return update(userId, (favourites) =>
    favourites.some(({ id }) => id === recipe.id)
      ? favourites
      : [favouriteSchema.parse(recipe), ...favourites],
  );
}

export function removeFavourite(userId: number, recipeId: string): Promise<RecipeSummary[]> {
  return update(userId, (favourites) => favourites.filter(({ id }) => id !== recipeId));
}
