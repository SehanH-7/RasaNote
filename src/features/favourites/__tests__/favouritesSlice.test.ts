import AsyncStorage from '@react-native-async-storage/async-storage';

import * as authApi from '@/features/auth/authApi';
import { login, logout, restoreSession } from '@/features/auth/authSlice';
import * as tokenStorage from '@/features/auth/tokenStorage';
import type { RecipeSummary } from '@/features/recipes/types';
import { createStore, type AppStore } from '@/store/store';

import {
  addFavourite,
  loadFavourites,
  removeFavourite,
  selectFavourites,
  selectFavouritesStatus,
  selectIsFavourite,
} from '../favouritesSlice';

jest.mock('@/features/auth/authApi');
jest.mock('@/features/auth/tokenStorage');

const storage = jest.mocked(AsyncStorage);

function sessionFor(id: number) {
  const user = { id, username: `user${id}`, firstName: 'Test', lastName: 'User', email: 'a@b.lk' };
  return { accessToken: 'secret-access', refreshToken: 'secret-refresh', user };
}

async function logIn(store: AppStore, userId: number) {
  jest.mocked(authApi.login).mockResolvedValueOnce(sessionFor(userId));
  await store.dispatch(login({ username: 'user', password: 'password1' }));
}

async function signedInStore(userId = 1) {
  const store = createStore();
  await logIn(store, userId);
  await store.dispatch(loadFavourites(userId));
  return store;
}

const curry: RecipeSummary = {
  id: '1',
  title: 'Prawn curry',
  imageUrl: null,
  category: 'Seafood',
  origin: 'Thai',
};
const flan: RecipeSummary = { ...curry, id: '2', title: 'Flan', category: 'Dessert' };

const favourites = (store: AppStore) => selectFavourites(store.getState());
const status = (store: AppStore) => selectFavouritesStatus(store.getState());

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

it('adds, checks and removes a favourite', async () => {
  const store = await signedInStore();

  await store.dispatch(addFavourite(curry));
  expect(selectIsFavourite(store.getState(), '1')).toBe(true);
  expect(selectIsFavourite(store.getState(), '2')).toBe(false);

  await store.dispatch(removeFavourite('1'));
  expect(selectIsFavourite(store.getState(), '1')).toBe(false);
});

it('restores favourites after the app restarts', async () => {
  const beforeRestart = await signedInStore();
  await beforeRestart.dispatch(addFavourite(curry));

  // A new store has empty memory, like a freshly opened app.
  const store = createStore();
  jest.mocked(tokenStorage.loadSession).mockResolvedValueOnce(sessionFor(1));
  jest.mocked(authApi.getCurrentUser).mockResolvedValueOnce(sessionFor(1).user);
  await store.dispatch(restoreSession());
  expect(status(store)).toBe('loading');
  await store.dispatch(loadFavourites(1));

  expect(status(store)).toBe('ready');
  expect(favourites(store)).toEqual([curry]);
});

it('shows exactly what was saved after several quick taps', async () => {
  const store = await signedInStore();

  await Promise.all([
    store.dispatch(addFavourite(curry)),
    store.dispatch(addFavourite(flan)),
    store.dispatch(removeFavourite('1')),
  ]);
  expect(favourites(store)).toEqual([flan]);

  await store.dispatch(loadFavourites(1));
  expect(favourites(store)).toEqual([flan]);
});

describe('different accounts', () => {
  it('hides favourites on logout and brings them back at the next login', async () => {
    const store = await signedInStore(1);
    await store.dispatch(addFavourite(curry));

    await store.dispatch(logout());
    expect(favourites(store)).toEqual([]);

    await logIn(store, 2);
    await store.dispatch(loadFavourites(2));
    expect(favourites(store)).toEqual([]);
    await store.dispatch(addFavourite(flan));

    await store.dispatch(logout());
    await logIn(store, 1);
    await store.dispatch(loadFavourites(1));
    expect(favourites(store)).toEqual([curry]);
  });

  it('ignores a slow result that arrives after switching account', async () => {
    const store = await signedInStore(1);
    await store.dispatch(addFavourite(curry));

    let finishReading = (_saved: string) => {};
    storage.getItem.mockImplementationOnce(
      () => new Promise((resolve) => (finishReading = resolve)),
    );
    const slowLoad = store.dispatch(loadFavourites(1));
    await store.dispatch(logout());
    await logIn(store, 2);
    finishReading(JSON.stringify([curry]));
    await slowLoad;

    expect(favourites(store)).toEqual([]);
    expect(status(store)).toBe('loading');
  });

  it('saves a late change to the account that made it', async () => {
    const store = await signedInStore(1);

    let finishSaving = () => {};
    storage.getItem.mockImplementationOnce(
      () => new Promise((resolve) => (finishSaving = () => resolve(null))),
    );
    const slowAdd = store.dispatch(addFavourite(curry));
    await store.dispatch(logout());
    await logIn(store, 2);
    finishSaving();
    await slowAdd;
    await store.dispatch(loadFavourites(2));
    expect(favourites(store)).toEqual([]);

    await store.dispatch(logout());
    await logIn(store, 1);
    await store.dispatch(loadFavourites(1));
    expect(favourites(store)).toEqual([curry]);
  });

  it('saves nothing when signed out', async () => {
    const result = await createStore().dispatch(addFavourite(curry));

    expect(addFavourite.rejected.match(result)).toBe(true);
    expect(storage.setItem).not.toHaveBeenCalled();
  });
});

describe('storage failures', () => {
  it('reports a failed load, and loading again works', async () => {
    const store = await signedInStore();
    await store.dispatch(addFavourite(curry));

    storage.getItem.mockRejectedValueOnce(new Error('Disk error'));
    await store.dispatch(loadFavourites(1));
    expect(status(store)).toBe('failed');

    await store.dispatch(loadFavourites(1));
    expect(status(store)).toBe('ready');
    expect(favourites(store)).toEqual([curry]);
  });

  it('brings back the whole list when a recipe is added after a failed load', async () => {
    const store = await signedInStore();
    await store.dispatch(addFavourite(curry));
    await store.dispatch(logout());
    await logIn(store, 1);
    storage.getItem.mockRejectedValueOnce(new Error('Disk error'));
    await store.dispatch(loadFavourites(1));

    await store.dispatch(addFavourite(flan));

    expect(status(store)).toBe('ready');
    expect(favourites(store)).toEqual([flan, curry]);
  });

  it('does not show a favourite that could not be saved', async () => {
    const store = await signedInStore();
    storage.setItem.mockRejectedValueOnce(new Error('Storage full'));

    const result = await store.dispatch(addFavourite(curry));

    expect(result.payload).toBe('Could not save this favourite. Please try again.');
    expect(favourites(store)).toEqual([]);
  });

  it('keeps a favourite that could not be removed', async () => {
    const store = await signedInStore();
    await store.dispatch(addFavourite(curry));
    storage.setItem.mockRejectedValueOnce(new Error('Disk error'));

    const result = await store.dispatch(removeFavourite('1'));

    expect(result.payload).toBe('Could not remove this favourite. Please try again.');
    expect(favourites(store)).toEqual([curry]);
  });
});

it('never writes login tokens to AsyncStorage', async () => {
  const store = await signedInStore();
  await store.dispatch(addFavourite(curry));

  expect(storage.setItem).toHaveBeenCalledTimes(1);
  expect(JSON.stringify(storage.setItem.mock.calls)).not.toContain('secret');
});
