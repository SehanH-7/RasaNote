import {
  describeNoResults,
  describeResults,
  filterByTitle,
  getRecipeSubtitle,
} from '../recipeBrowsing';
import type { RecipeSummary } from '../types';

function recipe(title: string, details: Partial<RecipeSummary> = {}): RecipeSummary {
  return { id: title, title, imageUrl: null, category: 'Seafood', origin: 'Brazil', ...details };
}

describe('getRecipeSubtitle', () => {
  it('shows the category and origin', () => {
    expect(getRecipeSubtitle(recipe('Stew'))).toBe('Seafood · Brazil');
  });

  it('leaves out whichever is missing', () => {
    expect(getRecipeSubtitle(recipe('Stew', { origin: null }))).toBe('Seafood');
    expect(getRecipeSubtitle(recipe('Stew', { category: null }))).toBe('Brazil');
    expect(getRecipeSubtitle(recipe('Stew', { category: null, origin: null }))).toBe('');
  });
});

describe('filterByTitle', () => {
  const recipes = [recipe('Crème Brûlée'), recipe('Prawn curry'), recipe('Fish Curry')];
  const titles = (searchText: string) => filterByTitle(recipes, searchText).map((r) => r.title);

  it('ignores capital letters, accents and outer spaces', () => {
    expect(titles(' CURRY ')).toEqual(['Prawn curry', 'Fish Curry']);
    expect(titles('creme')).toEqual(['Crème Brûlée']);
  });

  it('keeps every recipe when the search is empty', () => {
    expect(titles('')).toHaveLength(3);
  });

  it('returns nothing when no title matches', () => {
    expect(titles('pizza')).toEqual([]);
  });
});

describe('describeResults', () => {
  it.each([
    [25, null, '', 'Recipes to get you started'],
    [84, 'Seafood', '', '84 Seafood recipes'],
    [1, 'Goat', '', '1 Goat recipe'],
    [3, null, 'curry', '3 recipes for “curry”'],
    [2, 'Seafood', 'curry', '2 Seafood recipes for “curry”'],
    // TheMealDB stops at 25, so there may be more matches than we can show.
    [25, null, 'chicken', 'First 25 recipes for “chicken”'],
    // A category is loaded in full, so 25 really is the total.
    [25, 'Beef', 'pie', '25 Beef recipes for “pie”'],
  ])('describes %i results (category %p, search %p)', (count, category, searchText, expected) => {
    expect(describeResults(count, { category, searchText })).toBe(expected);
  });
});

describe('describeNoResults', () => {
  it('suggests searching every category when one is chosen', () => {
    expect(describeNoResults({ category: 'Goat', searchText: 'cake' })).toBe(
      'No Goat recipes match “cake”. Choose All to search every category.',
    );
  });

  it('suggests another word when searching everything', () => {
    expect(describeNoResults({ category: null, searchText: 'zzz' })).toContain('try another word');
  });
});
