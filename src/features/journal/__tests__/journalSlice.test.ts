import AsyncStorage from '@react-native-async-storage/async-storage';

import * as authApi from '@/features/auth/authApi';
import { login, logout } from '@/features/auth/authSlice';
import {
  addFavourite,
  loadFavourites,
  removeFavourite,
  selectIsFavourite,
} from '@/features/favourites/favouritesSlice';
import type { RecipeSummary } from '@/features/recipes/types';
import { createStore, type AppStore } from '@/store/store';

import { loadJournal, saveNote, selectEntry, selectJournalStatus } from '../journalSlice';

jest.mock('@/features/auth/authApi');
jest.mock('@/features/auth/tokenStorage');

const storage = jest.mocked(AsyncStorage);

const curry: RecipeSummary = {
  id: '1',
  title: 'Prawn curry',
  imageUrl: null,
  category: 'Seafood',
  origin: 'Thai',
};

async function logIn(store: AppStore, id: number) {
  const user = { id, username: `user${id}`, firstName: 'Test', lastName: 'User', email: 'a@b.lk' };
  jest
    .mocked(authApi.login)
    .mockResolvedValueOnce({ accessToken: 'access', refreshToken: 'refresh', user });
  await store.dispatch(login({ username: 'user', password: 'password1' }));
  await store.dispatch(loadFavourites(id));
  await store.dispatch(loadJournal(id));
}

/** Signed in as user 1, with the curry as a favourite. */
async function readyStore() {
  const store = createStore();
  await logIn(store, 1);
  await store.dispatch(addFavourite(curry));
  return store;
}

const note = (store: AppStore) => selectEntry(store.getState(), '1')?.noteText;
const write = (noteText: string) => saveNote({ recipeId: '1', noteText });

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

it('saves, edits and deletes a note', async () => {
  const store = await readyStore();

  await store.dispatch(write('  Less salt \n'));
  expect(note(store)).toBe('Less salt');
  await store.dispatch(write('More garlic'));
  expect(note(store)).toBe('More garlic');
  await store.dispatch(write(''));
  expect(selectEntry(store.getState(), '1')).toBeUndefined();
});

it('restores the note after the app restarts', async () => {
  await (await readyStore()).dispatch(write('Less salt'));

  const store = createStore();
  await logIn(store, 1);

  expect(selectJournalStatus(store.getState())).toBe('ready');
  expect(note(store)).toBe('Less salt');
});

it('keeps notes separate for each account', async () => {
  const store = await readyStore();
  await store.dispatch(write('Private'));

  await store.dispatch(logout());
  expect(note(store)).toBeUndefined();
  await logIn(store, 2);
  expect(note(store)).toBeUndefined();

  await store.dispatch(logout());
  await logIn(store, 1);
  expect(note(store)).toBe('Private');
});

it('only accepts notes for favourites', async () => {
  const store = createStore();
  await logIn(store, 1);

  const result = await store.dispatch(write('Tasty'));

  expect(result.payload).toBe('Add this recipe to your favourites first.');
  expect(note(store)).toBeUndefined();
});

it('keeps the old note when saving fails', async () => {
  const store = await readyStore();
  await store.dispatch(write('Old'));
  storage.setItem.mockRejectedValueOnce(new Error('Storage full'));

  const result = await store.dispatch(write('New'));

  expect(result.payload).toBe('Could not save your note. Please try again.');
  expect(note(store)).toBe('Old');
});

it('reports a journal that cannot be read', async () => {
  const store = await readyStore();
  storage.getItem.mockRejectedValueOnce(new Error('Disk error'));

  await store.dispatch(loadJournal(1));

  expect(selectJournalStatus(store.getState())).toBe('failed');
});

describe('removing a favourite', () => {
  it('also deletes its note', async () => {
    const store = await readyStore();
    await store.dispatch(write('Tasty'));

    await store.dispatch(removeFavourite('1'));
    await store.dispatch(addFavourite(curry));

    expect(note(store)).toBeUndefined();
  });

  it('keeps the favourite and note if the note cannot be deleted', async () => {
    const store = await readyStore();
    await store.dispatch(write('Tasty'));
    storage.setItem.mockRejectedValueOnce(new Error('Disk error'));

    const result = await store.dispatch(removeFavourite('1'));

    expect(removeFavourite.rejected.match(result)).toBe(true);
    expect(selectIsFavourite(store.getState(), '1')).toBe(true);
    expect(note(store)).toBe('Tasty');
  });
});
