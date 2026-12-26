import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Recipe, RecipeSummary } from '@/features/recipes/types';

import { addFavourite, loadFavourites, removeFavourite } from '../favouritesStorage';

const EMILY = 1;
const MICHAEL = 2;
const emilysKey = 'rasanote.favourites.1';

function recipe(id: string): RecipeSummary {
  return { id, title: `Recipe ${id}`, imageUrl: null, category: 'Seafood', origin: null };
}

const ids = (favourites: RecipeSummary[]) => favourites.map(({ id }) => id);

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

it('starts empty', async () => {
  expect(await loadFavourites(EMILY)).toEqual([]);
});

it('saves, reads back and removes favourites, newest first', async () => {
  await addFavourite(EMILY, recipe('1'));
  await addFavourite(EMILY, recipe('2'));
  expect(await loadFavourites(EMILY)).toEqual([recipe('2'), recipe('1')]);

  await removeFavourite(EMILY, '2');
  expect(await loadFavourites(EMILY)).toEqual([recipe('1')]);
});

it('does not save the same recipe twice', async () => {
  await addFavourite(EMILY, recipe('1'));

  expect(ids(await addFavourite(EMILY, recipe('1')))).toEqual(['1']);
});

it('saves only the card details of a full recipe', async () => {
  const fullRecipe: Recipe = { ...recipe('1'), ingredients: [], instructions: [] };

  expect(await addFavourite(EMILY, fullRecipe)).toEqual([recipe('1')]);
});

it('keeps every change when several happen at once', async () => {
  await addFavourite(EMILY, recipe('1'));
  await Promise.all([
    addFavourite(EMILY, recipe('2')),
    removeFavourite(EMILY, '1'),
    addFavourite(EMILY, recipe('3')),
  ]);

  expect(ids(await loadFavourites(EMILY))).toEqual(['3', '2']);
});

it('keeps each account separate', async () => {
  await addFavourite(EMILY, recipe('1'));
  await addFavourite(MICHAEL, recipe('2'));
  await removeFavourite(MICHAEL, '1');

  expect(ids(await loadFavourites(EMILY))).toEqual(['1']);
  expect(ids(await loadFavourites(MICHAEL))).toEqual(['2']);
});

describe('damaged data', () => {
  it.each(['not json', 'null', '{"id":"1"}'])('treats %s as an empty list', async (saved) => {
    await AsyncStorage.setItem(emilysKey, saved);

    expect(await loadFavourites(EMILY)).toEqual([]);
    expect(ids(await addFavourite(EMILY, recipe('1')))).toEqual(['1']);
  });

  it('skips damaged items and keeps the rest', async () => {
    const saved = [{ id: 5 }, null, recipe('1'), { ...recipe('2'), title: '' }];
    await AsyncStorage.setItem(emilysKey, JSON.stringify(saved));

    expect(ids(await loadFavourites(EMILY))).toEqual(['1']);
  });
});

describe('storage failures', () => {
  it('never overwrites favourites that could not be read', async () => {
    await addFavourite(EMILY, recipe('1'));
    jest.mocked(AsyncStorage.getItem).mockRejectedValueOnce(new Error('Disk error'));

    await expect(addFavourite(EMILY, recipe('2'))).rejects.toThrow('Disk error');
    expect(ids(await loadFavourites(EMILY))).toEqual(['1']);
  });

  it('still works after a failed save', async () => {
    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('Storage full'));

    await expect(addFavourite(EMILY, recipe('1'))).rejects.toThrow('Storage full');
    expect(ids(await addFavourite(EMILY, recipe('2')))).toEqual(['2']);
  });
});
