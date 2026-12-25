import type { RecipeSummary } from './types';

/** TheMealDB never returns more than this many recipes for one search. */
export const SEARCH_LIMIT = 25;

export type RecipeFilter = {
  /** Null means every category. */
  category: string | null;
  searchText: string;
};

/** For example "Seafood · Brazil", or just "Seafood" when the origin is missing. */
export function getRecipeSubtitle({ category, origin }: RecipeSummary): string {
  return [category, origin].filter(Boolean).join(' · ');
}

/** Lower case without accents, so "creme" finds "Crème Brûlée". */
function simplify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function filterByTitle(recipes: RecipeSummary[], searchText: string): RecipeSummary[] {
  const wanted = simplify(searchText.trim());
  return recipes.filter((recipe) => simplify(recipe.title).includes(wanted));
}

/** The line above the list that says what is being shown. */
export function describeResults(count: number, { category, searchText }: RecipeFilter): string {
  if (!category && !searchText) {
    return 'Recipes to get you started';
  }
  const isCapped = !category && count >= SEARCH_LIMIT;
  const words = [
    isCapped ? `First ${count}` : count,
    category,
    count === 1 ? 'recipe' : 'recipes',
    searchText && `for “${searchText}”`,
  ];
  return words.filter(Boolean).join(' ');
}

/** The message for an empty list, with a hint about what to try next. */
export function describeNoResults({ category, searchText }: RecipeFilter): string {
  if (category && searchText) {
    return `No ${category} recipes match “${searchText}”. Choose All to search every category.`;
  }
  if (searchText) {
    return `No recipes match “${searchText}”. Check the spelling or try another word.`;
  }
  return 'There is nothing here at the moment. Try another category.';
}
