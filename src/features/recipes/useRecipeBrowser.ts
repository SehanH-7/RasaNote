import { skipToken } from '@reduxjs/toolkit/query/react';
import { useState } from 'react';

import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import {
  getRecipeErrorMessage,
  useGetCategoriesQuery,
  useGetRecipesByCategoryQuery,
  useSearchRecipesQuery,
} from '@/services/recipesApi';

import { filterByTitle, type RecipeFilter } from './recipeBrowsing';

const SEARCH_DELAY_MS = 400;

/**
 * The search text, chosen category and matching recipes for Home.
 *
 * TheMealDB cannot search inside a category, and it returns at most 25 search
 * results. So with a category chosen we load that whole category and filter it
 * on the device. Without one, TheMealDB does the search.
 */
export function useRecipeBrowser() {
  const [inputText, setInputText] = useState('');
  const [category, setCategory] = useState<string | null>(null);

  // Waits for a pause in typing, so we do not send a request for every letter.
  // Clearing the search has no delay.
  const trimmedText = inputText.trim();
  const searchText = useDebouncedValue(trimmedText, trimmedText ? SEARCH_DELAY_MS : 0);

  const categories = useGetCategoriesQuery();
  const search = useSearchRecipesQuery(category ? skipToken : searchText);
  const categoryRecipes = useGetRecipesByCategoryQuery(category ?? skipToken);

  // `currentData` is empty while a new search loads, so old results are never
  // shown under the new search text.
  const { currentData, error, isFetching, refetch } = category ? categoryRecipes : search;
  const filter: RecipeFilter = { category, searchText };

  return {
    inputText,
    setInputText,
    setCategory,
    filter,
    categories: categories.data ?? [],
    categoriesFailed: categories.isError,
    retryCategories: categories.refetch,
    recipes: category && currentData ? filterByTitle(currentData, searchText) : currentData,
    errorMessage: error && !isFetching ? getRecipeErrorMessage(error) : null,
    retry: () => {
      refetch();
      if (categories.isError) {
        categories.refetch();
      }
    },
  };
}
