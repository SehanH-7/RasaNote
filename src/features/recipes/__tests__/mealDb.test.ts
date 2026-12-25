import { categoryListReply, recipeListReply, recipeReply, toSteps } from '../mealDb';

const meal = {
  idMeal: '52772',
  strMeal: 'Teriyaki Chicken Casserole',
  strMealThumb: 'https://www.themealdb.com/images/media/meals/wvpsxx1468256321.jpg',
  strCategory: 'Chicken',
  strArea: 'Japanese',
  strCountry: 'Japan',
};

const summary = {
  id: '52772',
  title: 'Teriyaki Chicken Casserole',
  imageUrl: meal.strMealThumb,
  category: 'Chicken',
  origin: 'Japanese',
};

describe('recipeListReply', () => {
  it('converts recipes to the app format', () => {
    expect(recipeListReply.parse({ meals: [meal] })).toEqual([summary]);
  });

  it('returns an empty list when nothing matches', () => {
    expect(recipeListReply.parse({ meals: null })).toEqual([]);
  });

  it('uses the country when there is no cuisine', () => {
    const [recipe] = recipeListReply.parse({ meals: [{ ...meal, strArea: null }] });

    expect(recipe.origin).toBe('Japan');
  });

  it('keeps a recipe whose optional details are missing, blank or the wrong type', () => {
    const meals = [{ idMeal: '1', strMeal: ' Soup ', strMealThumb: 'http://x.test/a.jpg', strCategory: ' ', strArea: 5 }];

    expect(recipeListReply.parse({ meals })).toEqual([
      { id: '1', title: 'Soup', imageUrl: null, category: null, origin: null },
    ]);
  });

  it('skips recipes without an ID or title', () => {
    const meals = [{ ...meal, idMeal: null }, null, meal, { ...meal, strMeal: '' }];

    expect(recipeListReply.parse({ meals })).toEqual([summary]);
  });

  it.each([
    ['no meals field', {}],
    ['a text reply', { meals: 'Something else' }],
    ['no readable recipes', { meals: [{ id: 1, name: 'New format' }] }],
  ])('rejects a reply with %s', (_name, body) => {
    expect(recipeListReply.safeParse(body).success).toBe(false);
  });
});

describe('recipeReply', () => {
  it('pairs each ingredient with its measure and ignores empty slots', () => {
    const recipe = recipeReply.parse({
      meals: [
        {
          ...meal,
          strInstructions: 'Mix.\r\nBake.',
          strIngredient1: 'soy sauce',
          strMeasure1: '3/4 cup ',
          strIngredient2: '',
          strMeasure2: ' ',
          strIngredient3: 'water',
          strMeasure3: ' ',
          strIngredient20: 'rice',
          strMeasure20: '3 cups',
        },
      ],
    });

    expect(recipe).toEqual({
      ...summary,
      ingredients: [
        { name: 'soy sauce', measure: '3/4 cup' },
        { name: 'water', measure: null },
        { name: 'rice', measure: '3 cups' },
      ],
      steps: ['Mix.', 'Bake.'],
    });
  });

  it('still opens a recipe that has no ingredients or instructions', () => {
    expect(recipeReply.parse({ meals: [meal] })).toEqual({ ...summary, ingredients: [], steps: [] });
  });

  it.each([null, 'Invalid ID', []])('returns null when the recipe is not found (%p)', (meals) => {
    expect(recipeReply.parse({ meals })).toBeNull();
  });

  it('rejects a recipe without a title', () => {
    expect(recipeReply.safeParse({ meals: [{ ...meal, strMeal: null }] }).success).toBe(false);
  });
});

describe('categoryListReply', () => {
  it('keeps the name and image', () => {
    const image = 'https://www.themealdb.com/images/category/beef.png';
    const categories = [{ idCategory: '1', strCategory: 'Beef', strCategoryThumb: image }];

    expect(categoryListReply.parse({ categories })).toEqual([{ name: 'Beef', imageUrl: image }]);
  });
});

describe('toSteps', () => {
  // These are the styles found in real TheMealDB recipes.
  it.each([
    ['"step 1" lines', 'step 1\r\nMix.\r\n\r\nstep 2\r\nBake.'],
    ['number lines', '1\r\nMix.\r\n2\r\nBake.'],
    ['numbered sentences', '1. Mix.\r\n2. Bake.'],
    ['numbers without a space', '01.Mix.\r\n02.Bake.'],
    ['"STEP 1 -" prefixes', 'STEP 1 - Mix.\r\nSTEP 2 - Bake.'],
    ['checkbox lines', '▢\r\nMix.\r\n▢\r\nBake.'],
  ])('removes %s', (_name, instructions) => {
    expect(toSteps(instructions)).toEqual(['Mix.', 'Bake.']);
  });

  it('keeps amounts at the start of a step', () => {
    expect(toSteps('2 eggs go in first.\n1.5 cups of milk go next.')).toEqual([
      '2 eggs go in first.',
      '1.5 cups of milk go next.',
    ]);
  });
});
