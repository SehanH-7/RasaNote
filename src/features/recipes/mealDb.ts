import { z, type ZodType } from 'zod';

import type { Ingredient, Recipe, RecipeCategory, RecipeSummary } from './types';

/**
 * Checks TheMealDB replies and converts them to the app's own types.
 *
 * A recipe must have an ID and a title. Anything else that is missing, blank or
 * the wrong type becomes null, so one bad field does not hide the whole recipe.
 */

/**
 * RTK Query assumes a schema's input and output have the same type. Ours convert
 * one into the other, so the input type is left open.
 */
type ReplySchema<T> = ZodType<T, any>;

const INGREDIENT_FIELDS = 20;

const requiredText = z.string().trim().min(1);
const optionalText = requiredText.nullable().catch(null);
/** Phones block plain http images by default, so only https links are kept. */
const imageUrl = z.string().trim().startsWith('https://').nullable().catch(null);

/**
 * Skips broken items so the rest of the list still shows. If every item is
 * broken, the reply format has probably changed, so the whole reply fails.
 */
function listOf<T>(itemSchema: ZodType<T>) {
  return z.array(z.unknown()).transform((items, context) => {
    const valid = items.flatMap((item) => {
      const result = itemSchema.safeParse(item);
      return result.success ? [result.data] : [];
    });
    if (items.length > 0 && valid.length === 0) {
      context.addIssue({ code: 'custom', message: 'No item in the list could be read' });
      return z.NEVER;
    }
    return valid;
  });
}

const summaryFields = z.object({
  idMeal: requiredText,
  strMeal: requiredText,
  strMealThumb: imageUrl,
  strCategory: optionalText,
  strArea: optionalText,
  strCountry: optionalText,
});

function toSummary(meal: z.infer<typeof summaryFields>): RecipeSummary {
  return {
    id: meal.idMeal,
    title: meal.strMeal,
    imageUrl: meal.strMealThumb,
    category: meal.strCategory,
    origin: meal.strArea ?? meal.strCountry,
  };
}

/** TheMealDB uses strIngredient1 to strIngredient20 and strMeasure1 to strMeasure20. */
function toIngredients(meal: Record<string, unknown>): Ingredient[] {
  const ingredients: Ingredient[] = [];
  for (let number = 1; number <= INGREDIENT_FIELDS; number++) {
    const name = optionalText.parse(meal[`strIngredient${number}`]);
    if (name) {
      ingredients.push({ name, measure: optionalText.parse(meal[`strMeasure${number}`]) });
    }
  }
  return ingredients;
}

/**
 * Recipes mark their steps in different ways: "step 1", "1", "1. Mix" or "▢".
 * This removes the markers so the app can number every recipe the same way.
 */
export function toSteps(instructions: string | null): string[] {
  return (instructions ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/^(step\s*\d+[\s.:)-]*|\d+[.)](?!\d)\s*)/i, ''))
    .filter((line) => /[a-z]/i.test(line));
}

const summarySchema = summaryFields.transform(toSummary);

const recipeSchema = z
  .looseObject({ ...summaryFields.shape, strInstructions: optionalText })
  .transform((meal): Recipe => ({
    ...toSummary(meal),
    ingredients: toIngredients(meal),
    steps: toSteps(meal.strInstructions),
  }));

const categorySchema = z
  .object({ strCategory: requiredText, strCategoryThumb: imageUrl })
  .transform((category): RecipeCategory => ({
    name: category.strCategory,
    imageUrl: category.strCategoryThumb,
  }));

/** TheMealDB sends null instead of an empty list when nothing matches. */
export const recipeListReply: ReplySchema<RecipeSummary[]> = z
  .object({ meals: listOf(summarySchema).nullable() })
  .transform(({ meals }) => meals ?? []);

/** An unknown ID gives null, and one that is not a number gives the text "Invalid ID". */
export const recipeReply: ReplySchema<Recipe | null> = z
  .object({ meals: z.union([z.array(recipeSchema), z.literal('Invalid ID'), z.null()]) })
  .transform(({ meals }) => (Array.isArray(meals) ? (meals[0] ?? null) : null));

export const categoryListReply: ReplySchema<RecipeCategory[]> = z
  .object({ categories: listOf(categorySchema) })
  .transform(({ categories }) => categories);
