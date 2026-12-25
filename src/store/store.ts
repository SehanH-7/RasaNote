import { configureStore } from '@reduxjs/toolkit';

import { authReducer } from '@/features/auth/authSlice';
import { favouritesReducer } from '@/features/favourites/favouritesSlice';
import { recipesApi } from '@/services/recipesApi';

/** A function rather than a single object, so each test can have a fresh store. */
export function createStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      favourites: favouritesReducer,
      [recipesApi.reducerPath]: recipesApi.reducer,
    },
    // RTK Query needs its middleware for caching and request handling.
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(recipesApi.middleware),
  });
}

export const store = createStore();

export type AppStore = ReturnType<typeof createStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
