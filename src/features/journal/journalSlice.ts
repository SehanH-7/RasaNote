import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { login, logout, restoreSession } from '@/features/auth/authSlice';
import type { RecipeSummary } from '@/features/recipes/types';

import * as journalStorage from './journalStorage';
import type { JournalChange, JournalEntry } from './journalStorage';
import * as photoStorage from './photoStorage';

export type JournalState = {
  /** The account this journal belongs to, or null when signed out. */
  userId: number | null;
  /** `failed` means the saved journal could not be read, not that it is empty. */
  status: 'idle' | 'loading' | 'ready' | 'failed';
  entries: JournalEntry[];
};

const initialState: JournalState = { userId: null, status: 'idle', entries: [] };

/** The entries together with their owner, so a late result cannot reach another account. */
type SavedJournal = { userId: number; entries: JournalEntry[] };

type JournalRootState = { journal: JournalState; favourites: { items: RecipeSummary[] } };

type ThunkConfig = {
  state: JournalRootState;
  rejectValue: string;
};

/** Reads the saved journal after login or app launch. Also used to try again. */
export const loadJournal = createAsyncThunk<SavedJournal, number>(
  'journal/load',
  async (userId) => ({ userId, entries: await journalStorage.loadEntries(userId) }),
);

const isFavourite = ({ favourites }: JournalRootState, recipeId: string) =>
  favourites.items.some(({ id }) => id === recipeId);

const NOT_A_FAVOURITE = 'Add this recipe to your favourites first.';

/** Saves a change for the signed-in user, then deletes a photo that is no longer used. */
async function saveChange(
  { journal }: JournalRootState,
  recipeId: string,
  change: JournalChange,
): Promise<SavedJournal> {
  const { userId } = journal;
  if (userId === null) {
    throw new Error('The journal needs a signed-in user');
  }
  const { entries, oldPhoto } = await journalStorage.updateEntry(userId, recipeId, change);
  if (oldPhoto) {
    await photoStorage.deletePhoto(userId, oldPhoto);
  }
  return { userId, entries };
}

type NoteForm = { recipeId: string; noteText: string };

/** Saves the note of a favourite recipe. An empty text deletes the note. */
export const saveNote = createAsyncThunk<SavedJournal, NoteForm, ThunkConfig>(
  'journal/saveNote',
  async ({ recipeId, noteText }, { getState, rejectWithValue }) => {
    if (!isFavourite(getState(), recipeId)) {
      return rejectWithValue(NOT_A_FAVOURITE);
    }
    try {
      return await saveChange(getState(), recipeId, { noteText: noteText.trim() });
    } catch {
      return rejectWithValue('Could not save your note. Please try again.');
    }
  },
);

type PhotoForm = { recipeId: string; pickedUri: string };

/**
 * Saves a photo and replaces the old one. The order matters: copy the new file,
 * save its name, and only then delete the old file. If a step fails, the old
 * photo is still there.
 */
export const savePhoto = createAsyncThunk<SavedJournal, PhotoForm, ThunkConfig>(
  'journal/savePhoto',
  async ({ recipeId, pickedUri }, { getState, rejectWithValue }) => {
    const state = getState();
    const { userId } = state.journal;
    if (userId === null || !isFavourite(state, recipeId)) {
      return rejectWithValue(NOT_A_FAVOURITE);
    }
    let photoName: string | null = null;
    try {
      photoName = await photoStorage.savePhoto(userId, pickedUri);
      return await saveChange(state, recipeId, { photoName });
    } catch {
      if (photoName) {
        await photoStorage.deletePhoto(userId, photoName);
      }
      return rejectWithValue('Could not save your photo. Please try again.');
    }
  },
);

/** Removes the photo but keeps the note. */
export const removePhoto = createAsyncThunk<SavedJournal, string, ThunkConfig>(
  'journal/removePhoto',
  async (recipeId, { getState, rejectWithValue }) => {
    try {
      return await saveChange(getState(), recipeId, { photoName: null });
    } catch {
      return rejectWithValue('Could not remove your photo. Please try again.');
    }
  },
);

/** Deletes the note and photo of a recipe. */
export const deleteEntry = createAsyncThunk<SavedJournal, string, ThunkConfig>(
  'journal/deleteEntry',
  async (recipeId, { getState, rejectWithValue }) => {
    try {
      return await saveChange(getState(), recipeId, { noteText: '', photoName: null });
    } catch {
      return rejectWithValue('Could not delete your note and photo. Please try again.');
    }
  },
);

const journalSlice = createSlice({
  name: 'journal',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    const startFor = (userId: number): JournalState => ({ userId, status: 'loading', entries: [] });

    const showSaved = (state: JournalState, { payload }: PayloadAction<SavedJournal>) => {
      if (payload.userId === state.userId) {
        state.status = 'ready';
        state.entries = payload.entries;
      }
    };

    builder
      // Every change of account starts with an empty journal.
      .addCase(login.fulfilled, (_state, { payload }) => startFor(payload.id))
      .addCase(restoreSession.fulfilled, (_state, { payload }) =>
        payload ? startFor(payload.id) : initialState,
      )
      // The saved journal stays on the phone for the next login.
      .addCase(logout.fulfilled, () => initialState)
      .addCase(loadJournal.pending, (state, { meta }) => {
        if (meta.arg === state.userId) {
          state.status = 'loading';
        }
      })
      .addCase(loadJournal.rejected, (state, { meta }) => {
        if (meta.arg === state.userId) {
          state.status = 'failed';
        }
      })
      .addCase(loadJournal.fulfilled, showSaved)
      .addCase(saveNote.fulfilled, showSaved)
      .addCase(savePhoto.fulfilled, showSaved)
      .addCase(removePhoto.fulfilled, showSaved)
      .addCase(deleteEntry.fulfilled, showSaved);
  },
  selectors: {
    selectJournalStatus: (state) => state.status,
    selectEntry: (state, recipeId: string) =>
      state.entries.find((entry) => entry.recipeId === recipeId),
  },
});

export const { selectJournalStatus, selectEntry } = journalSlice.selectors;
export const journalReducer = journalSlice.reducer;
