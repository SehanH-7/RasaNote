/**
 * The app's own recipe types. Screens use these and never see TheMealDB's field
 * names, so the recipe service could be replaced without changing the screens.
 * A value is null when TheMealDB does not provide it.
 */

/** What a recipe card needs. */
export type RecipeSummary = {
  id: string;
  title: string;
  imageUrl: string | null;
  category: string | null;
  /** A cuisine such as "Japanese", or a country when no cuisine is given. */
  origin: string | null;
};

export type Ingredient = {
  name: string;
  measure: string | null;
};

/** One line of the instructions. `number` is null for a heading such as "Notes". */
export type InstructionLine = {
  text: string;
  number: number | null;
};

/** What the details screen needs. */
export type Recipe = RecipeSummary & {
  /** The same ingredient can appear twice, so do not use the name as a list key. */
  ingredients: Ingredient[];
  instructions: InstructionLine[];
};

export type RecipeCategory = {
  name: string;
  imageUrl: string | null;
};
