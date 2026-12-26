import type { SerializedError } from '@reduxjs/toolkit';
import { createApi, fetchBaseQuery, type FetchBaseQueryError } from '@reduxjs/toolkit/query/react';

import { categoryListReply, recipeListReply, recipeReply } from '@/features/recipes/mealDb';
import type { Recipe, RecipeCategory, RecipeSummary } from '@/features/recipes/types';

/**
 * RTK Query API for TheMealDB. It caches replies and tracks loading and errors.
 * The schemas in `mealDb.ts` check each reply and convert it to the app's types.
 */
export const recipesApi = createApi({
  reducerPath: 'recipesApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://www.themealdb.com/api/json/v1/1/',
    timeout: 10_000,
    credentials: 'omit',
  }),
  // Turns a reply we cannot read into a normal request error.
  catchSchemaFailure: (): FetchBaseQueryError => ({
    status: 'CUSTOM_ERROR',
    error: 'TheMealDB sent a reply in an unexpected format',
  }),
  endpoints: (build) => ({
    getCategories: build.query<RecipeCategory[], void>({
      query: () => 'categories.php',
      rawResponseSchema: categoryListReply,
    }),

    getRecipesByCategory: build.query<RecipeSummary[], string>({
      query: (category) => ({ url: 'filter.php', params: { c: category } }),
      rawResponseSchema: recipeListReply,
      // This reply leaves out the category, but we know which one we asked for.
      transformResponse: (recipes: RecipeSummary[], _meta, category) =>
        recipes.map((recipe) => ({ ...recipe, category })),
    }),

    /** Searches by recipe name. An empty search returns a starter list of 25 recipes. */
    searchRecipes: build.query<RecipeSummary[], string>({
      query: (name) => ({ url: 'search.php', params: { s: name.trim() } }),
      rawResponseSchema: recipeListReply,
    }),

    /** The result is null when no recipe has this ID. */
    getRecipe: build.query<Recipe | null, string>({
      query: (id) => ({ url: 'lookup.php', params: { i: id } }),
      rawResponseSchema: recipeReply,
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetRecipesByCategoryQuery,
  useSearchRecipesQuery,
  useGetRecipeQuery,
} = recipesApi;

/** The message to show when a recipe request fails. */
export function getRecipeErrorMessage(error: FetchBaseQueryError | SerializedError): string {
  if ('status' in error && (error.status === 'FETCH_ERROR' || error.status === 'TIMEOUT_ERROR')) {
    return 'Could not reach the recipe service. Check your internet connection and try again.';
  }
  return 'The recipe service is not working properly right now. Please try again later.';
}
