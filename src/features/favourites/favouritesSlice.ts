import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { login, logout, restoreSession } from '@/features/auth/authSlice';
import { deleteEntry, type JournalState } from '@/features/journal/journalSlice';
import type { RecipeSummary } from '@/features/recipes/types';

import * as favouritesStorage from './favouritesStorage';

type FavouritesState = {
  /** The account these favourites belong to, or null when signed out. */
  userId: number | null;
  /** `failed` means the saved favourites could not be read, not that there are none. */
  status: 'idle' | 'loading' | 'ready' | 'failed';
  items: RecipeSummary[];
};

const initialState: FavouritesState = { userId: null, status: 'idle', items: [] };

/** A list together with its owner, so a late result cannot reach another account. */
type SavedFavourites = { userId: number; items: RecipeSummary[] };

type ThunkConfig = {
  state: { favourites: FavouritesState; journal: JournalState };
  rejectValue: string;
};

/** Reads the saved favourites after login or app launch. Also used to try again. */
export const loadFavourites = createAsyncThunk<SavedFavourites, number>(
  'favourites/load',
  async (userId) => ({ userId, items: await favouritesStorage.loadFavourites(userId) }),
);

/** Saves first and updates the screen after, so the app never shows an unsaved favourite. */
async function saveChange(
  userId: number | null,
  change: (userId: number) => Promise<RecipeSummary[]>,
): Promise<SavedFavourites> {
  if (userId === null) {
    throw new Error('Favourites need a signed-in user');
  }
  return { userId, items: await change(userId) };
}

export const addFavourite = createAsyncThunk<SavedFavourites, RecipeSummary, ThunkConfig>(
  'favourites/add',
  async (recipe, { getState, rejectWithValue }) => {
    try {
      return await saveChange(getState().favourites.userId, (userId) =>
        favouritesStorage.addFavourite(userId, recipe),
      );
    } catch {
      return rejectWithValue('Could not save this favourite. Please try again.');
    }
  },
);

/**
 * Also deletes the recipe's note and photo, so the screen must ask first. They
 * go first: if a step fails, the recipe is still a favourite and can be retried.
 */
export const removeFavourite = createAsyncThunk<SavedFavourites, string, ThunkConfig>(
  'favourites/remove',
  async (recipeId, { dispatch, getState, rejectWithValue }) => {
    try {
      await dispatch(deleteEntry(recipeId)).unwrap();
      return await saveChange(getState().favourites.userId, (userId) =>
        favouritesStorage.removeFavourite(userId, recipeId),
      );
    } catch {
      return rejectWithValue('Could not remove this favourite. Please try again.');
    }
  },
);

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    const startFor = (userId: number): FavouritesState => ({
      userId,
      status: 'loading',
      items: [],
    });

    const showSaved = (state: FavouritesState, { payload }: PayloadAction<SavedFavourites>) => {
      if (payload.userId === state.userId) {
        state.status = 'ready';
        state.items = payload.items;
      }
    };

    builder
      // Every change of account starts with an empty list.
      .addCase(login.fulfilled, (_state, { payload }) => startFor(payload.id))
      .addCase(restoreSession.fulfilled, (_state, { payload }) =>
        payload ? startFor(payload.id) : initialState,
      )
      // The saved favourites stay on the phone for the next login.
      .addCase(logout.fulfilled, () => initialState)
      .addCase(loadFavourites.pending, (state, { meta }) => {
        if (meta.arg === state.userId) {
          state.status = 'loading';
        }
      })
      .addCase(loadFavourites.rejected, (state, { meta }) => {
        if (meta.arg === state.userId) {
          state.status = 'failed';
        }
      })
      .addCase(loadFavourites.fulfilled, showSaved)
      .addCase(addFavourite.fulfilled, showSaved)
      .addCase(removeFavourite.fulfilled, showSaved);
  },
  selectors: {
    selectFavourites: (state) => state.items,
    selectFavouritesStatus: (state) => state.status,
    selectIsFavourite: (state, recipeId: string) => state.items.some(({ id }) => id === recipeId),
  },
});

export const { selectFavourites, selectFavouritesStatus, selectIsFavourite } =
  favouritesSlice.selectors;
export const favouritesReducer = favouritesSlice.reducer;
