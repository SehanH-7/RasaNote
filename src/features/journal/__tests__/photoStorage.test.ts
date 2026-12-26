import { File } from 'expo-file-system';

import { deletePhoto, getPhotoUri, savePhoto } from '../photoStorage';

/** The files on a pretend phone: address and content. */
const mockFiles = new Map<string, string>();

jest.mock('expo-file-system', () => {
  const join = (parts: (string | { uri: string })[]) =>
    parts.map((part) => (typeof part === 'string' ? part : part.uri)).join('/');

  class Directory {
    uri: string;
    constructor(...parts: (string | { uri: string })[]) {
      this.uri = join(parts);
    }
    create() {}
  }
  class File extends Directory {
    get exists() {
      return mockFiles.has(this.uri);
    }
    async copy(target: File) {
      mockFiles.set(target.uri, mockFiles.get(this.uri) ?? '');
    }
    delete() {
      mockFiles.delete(this.uri);
    }
  }
  return { Directory, File, Paths: { document: { uri: 'file:///documents' } } };
});

const EMILY = 1;
const MICHAEL = 2;
const picked = 'file:///cache/ImagePicker/IMG_1.png';

beforeEach(() => {
  mockFiles.clear();
  mockFiles.set(picked, 'curry');
});

it('keeps its own copy, which stays when the temporary file is deleted', async () => {
  const name = await savePhoto(EMILY, picked);
  expect(mockFiles.get(picked)).toBe('curry');

  mockFiles.delete(picked);
  const uri = getPhotoUri(EMILY, name);
  expect(uri).toBe(`file:///documents/journal-photos/1/${name}`);
  expect(mockFiles.get(uri ?? '')).toBe('curry');
  expect(name).toMatch(/^[\w-]+\.png$/);
});

it('gives every photo its own name', async () => {
  expect(await savePhoto(EMILY, picked)).not.toBe(await savePhoto(EMILY, picked));
});

it('deletes only the copy of that account', async () => {
  const name = await savePhoto(EMILY, picked);

  await deletePhoto(MICHAEL, name);
  expect(getPhotoUri(MICHAEL, name)).toBeNull();
  expect(getPhotoUri(EMILY, name)).not.toBeNull();

  await deletePhoto(EMILY, name);
  expect(getPhotoUri(EMILY, name)).toBeNull();
  expect([...mockFiles.keys()]).toEqual([picked]);
});

it('leaves no half-copied file when copying fails', async () => {
  jest.spyOn(File.prototype, 'copy').mockImplementationOnce(async (target) => {
    mockFiles.set(target.uri, 'cur');
    throw new Error('Disk full');
  });

  await expect(savePhoto(EMILY, picked)).rejects.toThrow('Disk full');
  expect([...mockFiles.keys()]).toEqual([picked]);
});

it('does not fail when a photo cannot be deleted', async () => {
  const name = await savePhoto(EMILY, picked);
  jest.spyOn(File.prototype, 'delete').mockImplementationOnce(() => {
    throw new Error('Locked');
  });

  await expect(deletePhoto(EMILY, name)).resolves.toBeUndefined();
});
