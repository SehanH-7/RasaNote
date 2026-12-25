import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { login, logout, restoreSession } from '@/features/auth/authSlice';
import type { RecipeSummary } from '@/features/recipes/types';

import * as journalStorage from './journalStorage';
import type { JournalChange, JournalEntry } from './journalStorage';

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

type ThunkConfig = {
  state: { journal: JournalState; favourites: { items: RecipeSummary[] } };
  rejectValue: string;
};

/** Reads the saved journal after login or app launch. Also used to try again. */
export const loadJournal = createAsyncThunk<SavedJournal, number>(
  'journal/load',
  async (userId) => ({ userId, entries: await journalStorage.loadEntries(userId) }),
);

/** Saves a change for the signed-in user. */
async function saveChange(
  { journal }: { journal: JournalState },
  recipeId: string,
  change: JournalChange,
): Promise<SavedJournal> {
  const { userId } = journal;
  if (userId === null) {
    throw new Error('The journal needs a signed-in user');
  }
  const { entries } = await journalStorage.updateEntry(userId, recipeId, change);
  return { userId, entries };
}

type NoteForm = { recipeId: string; noteText: string };

/** Saves the note of a favourite recipe. An empty text deletes the note. */
export const saveNote = createAsyncThunk<SavedJournal, NoteForm, ThunkConfig>(
  'journal/saveNote',
  async ({ recipeId, noteText }, { getState, rejectWithValue }) => {
    if (!getState().favourites.items.some(({ id }) => id === recipeId)) {
      return rejectWithValue('Add this recipe to your favourites first.');
    }
    try {
      return await saveChange(getState(), recipeId, { noteText: noteText.trim() });
    } catch {
      return rejectWithValue('Could not save your note. Please try again.');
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
