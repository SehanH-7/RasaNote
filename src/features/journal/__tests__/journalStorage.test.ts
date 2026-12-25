import AsyncStorage from '@react-native-async-storage/async-storage';

import { loadEntries, updateEntry } from '../journalStorage';

const EMILY = 1;
const MICHAEL = 2;
const emilysKey = 'rasanote.journal.1';

const dateNow = jest.spyOn(Date, 'now');

beforeEach(async () => {
  await AsyncStorage.clear();
  dateNow.mockReturnValue(1000);
});

it('saves a note with its dates and reads it back', async () => {
  await updateEntry(EMILY, '52772', { noteText: 'Less salt' });
  const entry = { recipeId: '52772', noteText: 'Less salt', photoName: null };
  expect(await loadEntries(EMILY)).toEqual([{ ...entry, createdAt: 1000, updatedAt: 1000 }]);

  dateNow.mockReturnValue(2000);
  await updateEntry(EMILY, '52772', { noteText: 'More garlic' });
  expect(await loadEntries(EMILY)).toEqual([
    { ...entry, noteText: 'More garlic', createdAt: 1000, updatedAt: 2000 },
  ]);
});

it('changes the note and photo separately', async () => {
  await updateEntry(EMILY, '1', { noteText: 'Tasty' });
  await updateEntry(EMILY, '1', { photoName: 'a.jpg' });
  await updateEntry(EMILY, '2', { photoName: 'b.jpg' });

  const { entries } = await updateEntry(EMILY, '1', { noteText: '' });
  expect(entries).toMatchObject([
    { recipeId: '1', noteText: '', photoName: 'a.jpg' },
    { recipeId: '2', noteText: '', photoName: 'b.jpg' },
  ]);
});

it('names a photo as unused only when it is replaced or removed', async () => {
  const change = async (update: Parameters<typeof updateEntry>[2]) =>
    (await updateEntry(EMILY, '1', update)).oldPhoto;

  expect(await change({ photoName: 'a.jpg' })).toBeNull();
  expect(await change({ noteText: 'Tasty' })).toBeNull();
  expect(await change({ photoName: 'b.jpg' })).toBe('a.jpg');
  expect(await change({ photoName: null })).toBe('b.jpg');
});

it('removes an entry that has no note and no photo', async () => {
  await updateEntry(EMILY, '1', { noteText: 'Tasty', photoName: 'a.jpg' });

  const { entries } = await updateEntry(EMILY, '1', { noteText: '', photoName: null });
  expect(entries).toEqual([]);
  expect(await loadEntries(EMILY)).toEqual([]);
});

it('keeps each account separate', async () => {
  await updateEntry(EMILY, '1', { noteText: 'Emily’s note' });
  await updateEntry(MICHAEL, '1', { noteText: 'Michael’s note' });
  await updateEntry(MICHAEL, '1', { noteText: '' });

  expect(await loadEntries(EMILY)).toMatchObject([{ noteText: 'Emily’s note' }]);
  expect(await loadEntries(MICHAEL)).toEqual([]);
});

it('keeps the note when the saved photo name is not a plain file name', async () => {
  const names = ['../../secret.jpg', 'file:///gallery/IMG_1.jpg', 5];
  const saved = names.map((photoName, index) => ({
    recipeId: `${index}`,
    noteText: 'Ok',
    photoName,
  }));
  await AsyncStorage.setItem(emilysKey, JSON.stringify(saved));

  const entries = await loadEntries(EMILY);
  expect(entries.map(({ noteText, photoName }) => [noteText, photoName])).toEqual([
    ['Ok', null],
    ['Ok', null],
    ['Ok', null],
  ]);
});

it('never overwrites a journal that could not be read', async () => {
  await updateEntry(EMILY, '1', { noteText: 'Precious' });
  jest.mocked(AsyncStorage.getItem).mockRejectedValueOnce(new Error('Disk error'));

  await expect(updateEntry(EMILY, '2', { noteText: 'New' })).rejects.toThrow('Disk error');
  expect(await loadEntries(EMILY)).toMatchObject([{ noteText: 'Precious' }]);
});
