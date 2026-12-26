import { recipesApi } from '@/services/recipesApi';

import { createStore } from '../store';

// A fake endpoint lets us test the store setup without using the network.
const testApi = recipesApi.injectEndpoints({
  endpoints: (build) => ({
    testRecipe: build.query<string, string>({
      queryFn: (id) => ({ data: `recipe ${id}` }),
    }),
  }),
});

const { testRecipe } = testApi.endpoints;

describe('createStore', () => {
  // RTK Query starts background timers. Fake timers stop them outliving the tests.
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('runs RTK Query requests and caches the result', async () => {
    const store = createStore();

    await store.dispatch(testRecipe.initiate('52772'));

    expect(testRecipe.select('52772')(store.getState()).data).toBe('recipe 52772');
  });

  it('gives each store its own state', async () => {
    const first = createStore();
    const second = createStore();

    await first.dispatch(testRecipe.initiate('52772'));

    expect(testRecipe.select('52772')(second.getState()).isUninitialized).toBe(true);
  });
});
