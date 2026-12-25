# RasaNote progress

| Phase | Status |
|---|---|
| 1. Foundation | Complete, merged into `develop` |
| 2. Authentication and session | Complete, merged into `develop` |
| 3. Recipe API, home, search and details | In progress: checkpoint 1 of 3 complete, waiting for review |
| 4. Persistent favourites | Not started |
| 5. Personal notes, photos and permissions | Not started |
| 6. Tests, lint, documentation and final review | Not started |

## Phase 1: Foundation (25 December 2026)

### Completed
- Moved the blank Expo template to Expo Router and removed `App.tsx` and `index.ts`.
- Added placeholder screens: Login, Register, Home, Favourites and Recipe details.
- Added Home and Favourites tabs. Details sits above them and receives only a typed recipe ID.
- Added theme tokens for colours, spacing and typography in `src/theme/`.
- Added shared components: `AppText`, `Button`, `ConfirmDialog`, `Icon`, `Screen`, `StateView`
  and `TextField`.
- Added the Redux store, typed hooks and an RTK Query API for TheMealDB with no endpoints yet.
- Set up ESLint and Jest, with two store tests.

### Check results

| Check | Result |
|---|---|
| TypeScript | Passed |
| ESLint | Passed |
| Jest | 2 tests passed |
| `expo-doctor` | 20 of 20 checks passed |
| Browser (headless Edge) | All screens and navigation worked with no console errors |
| Android JavaScript bundle | Built successfully, but not run on a device |

### Problems fixed
- Jest could not load `immer` and `react-redux`, so `jest.config.js` tells it to convert them.
- RTK Query left a timer running after the tests, so the tests use fake timers.
- Tab labels were cut off at phone width, so the tab bar is now taller.
- Screen readers announced the Details back button as "(tabs), back". It now says "RasaNote, back".

## Phase 2: Authentication and session (25 December 2026)

### Completed
- Login and registration forms with validation, loading states and clear error messages.
- DummyJSON login. The route guards then open Home automatically.
- Simulated registration, explained on both the Register and Login screens.
- Session saved in SecureStore on Android and iOS, and in memory only on web.
- Session restore at launch. An expired access token is refreshed, and being offline does not log
  the user out.
- Route guards: signed-out users always go to Login, and signed-in users cannot open the auth screens.
- The user's first name in the Home and Favourites headers, plus a Profile screen with logout.

### Check results

| Check | Result |
|---|---|
| TypeScript | Passed |
| ESLint | Passed |
| Jest | 35 tests passed in 6 files |
| `expo-doctor` | 20 of 20 checks passed |
| Browser (Edge, real DummyJSON) | Login, errors, offline, registration, guards, back button and logout worked |
| Android JavaScript bundle | Built, and contains the SecureStore version. Not run on a device |

SecureStore and session restore are only covered by tests that use mocks, not by a real device.

### What we learned about DummyJSON
- `/users/add` replies with success, but logging in with that account fails.
- Some replies contain the password in plain text. The app keeps only the user's ID, username, name
  and email, and does not send the registration password at all.
- Login also sends the tokens as cookies, which a phone would save outside SecureStore. Requests use
  `credentials: 'omit'` to prevent this, and a test checks it.
- Access tokens last 60 minutes and refresh tokens last 30 days.

### Problems fixed
- Expo Router warned about a start screen that was behind a guard, so that setting was removed.
- The loading state of `Button` was not announced to screen readers on web.
- An old login error was still visible after registering.

### Android checks still to do
1. Log in, fully close the app and reopen it. Home should open without logging in.
2. Log out, fully close the app and reopen it. Login should open.
3. Log in, turn on airplane mode and reopen the app. You should still be signed in.
4. Log in, wait more than 60 minutes and reopen the app. You should still be signed in.
5. Check that the keyboard does not cover the lower fields on Register.
6. Check that the Android back button on Home does not return to Login.

### Open issues
- **Deadline:** the brief says 13 December 2026. The lecturer has been told about the laptop problem.
- **Android:** nothing has been tested on a phone or emulator yet.
- **Expo Go:** the Expo CLI reports the Feather icon package as incompatible because it contains
  native folders. Expo says these icon packages work in Expo Go. Check this on a phone.
- **Security audit:** `npm audit` reports moderate issues inside Expo's own packages. Do not run
  `npm audit fix --force`, because it would downgrade Expo to SDK 52.
- **Web back button:** it is 30 px high in the browser header, below the 48 target. Check its size
  on Android.

### Temporary items to remove
- "Open sample recipe" on Home.

## Phase 3: Recipe discovery (started 25 December 2026)

| Checkpoint | Status |
|---|---|
| 1. Recipe types, API service and tests | Complete, waiting for review |
| 2. Home: recipe cards, categories and search | Not started |
| 3. Recipe details | Not started |

### Checkpoint 1 completed
- The app's own recipe types in `src/features/recipes/types.ts`. Screens will not use TheMealDB's
  field names.
- Checks and conversion of TheMealDB replies in `src/features/recipes/mealDb.ts`.
- Four requests in `src/services/recipesApi.ts`: categories, recipes by category, search by name and
  one recipe by ID.
- Requests stop after 10 seconds. `getRecipeErrorMessage` gives a different message for connection
  problems and service problems.
- No packages were added and no screens were changed.

### How bad data is handled

| Reply | Result |
|---|---|
| Missing image, category, origin or measure | That value becomes `null` and the recipe still shows |
| Recipe in a list without an ID or title | Skipped, and the other recipes still show |
| Nothing matches | Empty list |
| Unknown or invalid recipe ID | `null`, so Details can show "not found" |
| Nothing readable, not JSON, or a server error | Error with a clear message |

### Check results

| Check | Result |
|---|---|
| TypeScript | Passed |
| ESLint | Passed |
| Jest | 67 tests passed in 8 files, 32 of them new |
| Live TheMealDB (one-off check) | All 14 categories loaded, and all 790 recipes checked were readable |
| Android JavaScript bundle | Built successfully, but not run on a device |

### What we learned about TheMealDB
- Browsing by category returns only the title, image, area and country. There is no description, so
  cards will show the category and origin instead.
- About a quarter of recipes have no area, so the app uses the country.
- An ID that is not a number returns the text "Invalid ID" with a success status.
- Instructions mark their steps in several ways ("step 1", "1.", "01.", "▢"). The app removes the
  markers so that it can number every recipe the same way.
- Some recipes have headings such as "Notes" on their own line. These still count as steps.

### Remaining in Phase 3
- Home: recipe cards with an image, title, category and origin, plus category browsing and search.
- Details loaded by recipe ID, with ingredients, measurements and instructions.
- Loading, empty and error states with retry on both screens.
- Remove "Open sample recipe" from Home.
- The favourite button on cards and Details comes in Phase 4.
