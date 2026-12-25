import { createStore } from '@/store/store';

import { getRecipeErrorMessage, recipesApi } from '../recipesApi';

const { getCategories, getRecipe, getRecipesByCategory, searchRecipes } = recipesApi.endpoints;

const fetchMock = jest.fn();
const originalFetch = globalThis.fetch;

function reply(body: unknown, status = 200) {
  const text = typeof body === 'string' ? body : JSON.stringify(body);
  fetchMock.mockResolvedValueOnce(new Response(text, { status }));
}

const requestedUrl = () => fetchMock.mock.calls[0][0].url;

const meal = { idMeal: '52959', strMeal: 'Baked salmon', strMealThumb: null, strArea: 'British' };
const salmon = { id: '52959', title: 'Baked salmon', imageUrl: null, category: null, origin: 'British' };

// RTK Query starts background timers. Fake timers stop them outliving the tests.
beforeEach(() => {
  jest.useFakeTimers();
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
});
afterEach(() => jest.useRealTimers());
afterAll(() => {
  globalThis.fetch = originalFetch;
});

describe('requests', () => {
  const base = 'https://www.themealdb.com/api/json/v1/1';

  it('loads the categories', async () => {
    reply({ categories: [{ strCategory: 'Seafood', strCategoryThumb: null }] });

    const { data } = await createStore().dispatch(getCategories.initiate());

    expect(requestedUrl()).toBe(`${base}/categories.php`);
    expect(data).toEqual([{ name: 'Seafood', imageUrl: null }]);
  });

  it('adds the chosen category to each recipe', async () => {
    reply({ meals: [meal] });

    const { data } = await createStore().dispatch(getRecipesByCategory.initiate('Seafood'));

    expect(requestedUrl()).toBe(`${base}/filter.php?c=Seafood`);
    expect(data).toEqual([{ ...salmon, category: 'Seafood' }]);
  });

  it('trims the search text and escapes special characters', async () => {
    reply({ meals: null });

    const { data } = await createStore().dispatch(searchRecipes.initiate(' mac & cheese '));

    expect(new URL(requestedUrl()).searchParams.get('s')).toBe('mac & cheese');
    expect(data).toEqual([]);
  });

  it('loads one recipe by its ID and reuses the cached copy', async () => {
    reply({ meals: [meal] });
    const store = createStore();

    await store.dispatch(getRecipe.initiate('52959'));
    const { data } = await store.dispatch(getRecipe.initiate('52959'));

    expect(requestedUrl()).toBe(`${base}/lookup.php?i=52959`);
    expect(data).toEqual({ ...salmon, ingredients: [], instructions: [] });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('failures', () => {
  const offline = /internet connection/;
  const serviceProblem = /not working properly/;

  async function failedMessage() {
    const { data, error } = await createStore().dispatch(searchRecipes.initiate('salmon'));
    expect(data).toBeUndefined();
    return getRecipeErrorMessage(error!);
  }

  it('explains when there is no connection', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Network request failed'));

    expect(await failedMessage()).toMatch(offline);
  });

  it('gives up after 10 seconds without a reply', async () => {
    fetchMock.mockImplementationOnce(
      ({ signal }: Request) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener('abort', () => reject(signal.reason));
        }),
    );

    const message = failedMessage();
    await jest.advanceTimersByTimeAsync(10_000);

    expect(await message).toMatch(offline);
  });

  it.each([
    ['a server error', { message: 'Down' }, 500],
    ['a web page instead of JSON', '<html></html>', 200],
    ['an unexpected format', { recipes: [] }, 200],
  ])('explains when the service sends %s', async (_name, body, status) => {
    reply(body, status);

    expect(await failedMessage()).toMatch(serviceProblem);
  });

  it('can try again after a failure', async () => {
    const store = createStore();
    reply({}, 500);
    await store.dispatch(searchRecipes.initiate('salmon'));
    reply({ meals: [meal] });

    const { data } = await store.dispatch(searchRecipes.initiate('salmon', { forceRefetch: true }));

    expect(data).toEqual([salmon]);
  });
});
