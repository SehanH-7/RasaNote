import { z, type ZodType } from 'zod';

import type { RecipeSummary } from '@/features/recipes/types';
import { createAccountList } from '@/services/accountStorage';

/** Only what a recipe card needs. The schema drops everything else. */
const favouriteSchema: ZodType<RecipeSummary> = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  imageUrl: z.string().nullable(),
  category: z.string().nullable(),
  origin: z.string().nullable(),
});

const savedFavourites = createAccountList('favourites', favouriteSchema);

export function loadFavourites(userId: number): Promise<RecipeSummary[]> {
  return savedFavourites.load(userId);
}

/** Newest first. Adding the same recipe again does not create a second copy. */
export function addFavourite(userId: number, recipe: RecipeSummary): Promise<RecipeSummary[]> {
  return savedFavourites.update(userId, (favourites) =>
    favourites.some(({ id }) => id === recipe.id)
      ? favourites
      : [favouriteSchema.parse(recipe), ...favourites],
  );
}

export function removeFavourite(userId: number, recipeId: string): Promise<RecipeSummary[]> {
  return savedFavourites.update(userId, (favourites) =>
    favourites.filter(({ id }) => id !== recipeId),
  );
}
