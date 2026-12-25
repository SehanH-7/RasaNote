# RasaNote progress

| Phase | Status |
|---|---|
| 1. Foundation | Complete, waiting for review |
| 2. Authentication and session | Next |
| 3. Recipe API, home, search and details | Not started |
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

### Open issues
- **Deadline:** the brief says 13 December 2026. Confirm whether an extension applies.
- **Android:** nothing has been tested on a phone or emulator yet.
- **Expo Go:** the Expo CLI reports the Feather icon package as incompatible because it contains
  native folders. Expo says these icon packages work in Expo Go. Check this on a phone.
- **Security audit:** `npm audit` reports moderate issues inside Expo's own packages. Do not run
  `npm audit fix --force`, because it would downgrade Expo to SDK 52.
- **Web back button:** it is 30 px high in the browser header, below the 48 target. Check its size
  on Android.

### Temporary items to remove
- "Open sample recipe" and "Go to login" on Home, and "Go to Home" on Login.
- The app area is not protected yet. Anyone can open Home until Phase 2.

## Next: Phase 2, authentication and session
- Login and registration forms with validation, loading and error states.
- DummyJSON login, plus simulated registration that is clearly explained on screen.
- Token in SecureStore on Android and iOS, and in memory only on web.
- Session restore, route protection, the user's name in the header, and logout.
- Packages that need approval: `expo-secure-store`, `react-hook-form`, `zod` and
  `@hookform/resolvers`.
