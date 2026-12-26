# RasaNote

A recipe discovery app with a personal cooking journal, built with React Native and Expo for the
IN3210 Mobile Applications Development assignment.

- **Domain:** Food & Recipes
- **Twist:** Personal notes & photos
- **Bonus:** A dark mode setting that is remembered after a restart

> **Testing status:** the app has been tested in a browser and with automated tests. Testing on a
> physical Android phone is still pending. See [Testing](#testing).

## Screenshots

Taken in the browser at phone size (390 × 844). The journal shows a sample note and photo.

| Login | Home | Details |
|---|---|---|
| ![Login screen with username and password fields](docs/screenshots/login.jpg) | ![Home screen with search, categories and recipe cards](docs/screenshots/home.jpg) | ![Recipe details with photo, journal buttons and ingredients](docs/screenshots/details.jpg) |

| Favourites | Notes and photos (twist) | Dark mode (bonus) |
|---|---|---|
| ![Favourites tab with three saved recipes](docs/screenshots/favourites.jpg) | ![My journal section with a photo and a note](docs/screenshots/notes-photos.jpg) | ![Profile screen in dark mode with System, Light and Dark choices](docs/screenshots/dark-mode.jpg) |

## Features

- **Account:** login and registration forms with validation, the user's first name in the header, a
  profile screen and logout. A saved session is restored when the app opens.
- **Home:** recipe cards with a photo, title, category and origin. Browse 14 categories or search by
  name. Loading, empty and error states, with "Try again".
- **Details:** receives only a recipe ID and loads the recipe itself. Shows the ingredients, numbered
  steps and a favourite button.
- **Favourites:** add or remove from the cards or Details. The Favourites tab shows the saved recipes.
- **Notes and photos:** add one note and one photo to any favourite, from the camera or gallery. Both
  can be changed or removed. If camera permission is refused, the app explains it and the gallery can
  still be used. Leaving with an unsaved note asks first.
- **Dark mode:** tap your name, then choose **System**, **Light** or **Dark** under Appearance.

## Setup

You need [Node.js](https://nodejs.org/) 22.13 or later in version 22, 24.3 or later in version 24, or
version 26, and npm. No API keys or `.env` file are needed.

```powershell
git clone https://github.com/SehanH-7/RasaNote.git
cd RasaNote
npm.cmd install
```

These commands are for Windows PowerShell. On macOS or Linux, use `npm` and `npx`.

**In the browser**

```powershell
npx.cmd expo start --web
```

Then open <http://localhost:8081>.

**On an Android phone** (not tested yet)

1. Install [Expo Go](https://expo.dev/go) for SDK 58.
2. Connect the phone and the computer to the same Wi-Fi.
3. Run `npx.cmd expo start` and scan the QR code with Expo Go.

On the Login screen, press **Fill in demo account** to use the public DummyJSON test account.

Things to know:
- Registration is simulated. DummyJSON does not save new accounts, so they cannot log in.
- In the browser, refreshing the page logs you out, because login tokens are kept only in memory.
  Journal photos are lost too, because browsers have no app folder to save them in. Notes and
  favourites stay.
- Notes and photos are saved only on the device. RasaNote does not back them up or sync them.
- Recipes and Details need internet. The Favourites tab still lists the saved recipes without it.

## Architecture

```text
src/
  app/            Screens and navigation (Expo Router)
    (auth)/       Login and Register
    (app)/        Signed-in area: Home and Favourites tabs, recipe details, profile
  components/     Shared UI, such as Button, Screen and StateView
  features/       Code grouped by feature: auth, recipes, favourites, journal, appearance
  hooks/          Shared hooks
  services/       TheMealDB requests, a small HTTP helper and storage for each account
  store/          Redux store and typed hooks
  theme/          Light and dark colours, spacing and typography
```

Screens show data and send actions. Requests, saving and state rules are kept in `features/` and
`services/`, so they can be tested without a screen.

| Part | Technology |
|---|---|
| Navigation | Expo Router with protected routes and typed parameters |
| State | Redux Toolkit |
| Forms and data checks | react-hook-form and Zod |
| Icons | Feather |
| Camera and gallery | expo-image-picker |
| Tests | Jest |

### APIs

| Service | Used for | Endpoints |
|---|---|---|
| [DummyJSON](https://dummyjson.com/) | Login, session and simulated registration | `/auth/login`, `/auth/me`, `/auth/refresh`, `/users/add` |
| [TheMealDB](https://www.themealdb.com/) | Recipes | `categories.php`, `filter.php`, `search.php`, `lookup.php` |

Every reply is checked with a Zod schema before the app uses it. Requests stop after 10 seconds.

### What is saved on the device

| Data | Where | Separate for each account |
|---|---|---|
| Login tokens and basic user details | SecureStore, which uses the Android Keystore or iOS Keychain. Memory only in the browser | One session at a time, cleared on logout |
| Favourites | AsyncStorage | Yes |
| Notes and photo names | AsyncStorage | Yes |
| Photo files | A copy in the app's own folder, made with expo-file-system | Yes |
| Theme choice | AsyncStorage | No, it belongs to the device |

## State management

The app uses **Redux Toolkit**, with two ways to handle asynchronous work.

| Tool | Used for | Why it fits |
|---|---|---|
| RTK Query | TheMealDB requests, in `src/services/recipesApi.ts` | This is read-only server data. RTK Query gives caching, loading and error states, and retry without extra code |
| Async thunks | Login and session, favourites, journal and theme, in each feature's slice | These actions have several steps, such as calling DummyJSON and then saving the tokens, or copying a photo and then saving its name |
| Slices | The signed-in user, favourites, journal entries and theme choice | Several screens need the same data. For example, a heart changes on Home, Details and Favourites together |

Login tokens are never kept in Redux. Text being typed and open dialogs stay in the component that
uses them.

## Key decisions

### 1. RTK Query for recipes, thunks for work with several steps

I chose RTK Query to fetch and cache recipes, and async thunks for the multi-step work in login and local
storage. Recipes are only read from TheMealDB, so RTK Query can handle the caching, loading and error
states. Login is different: it calls DummyJSON and then saves the tokens. Saving a photo also has steps
that must happen in the right order, and a thunk lets me write them one after another.

Code: `src/services/recipesApi.ts`, `src/features/auth/authSlice.ts` and
`src/features/journal/journalSlice.ts`.

### 2. Separate favourites, notes and photos for each account

I chose to save this data for each account, so that people who share a device do not see each other's
favourites, notes or photos in the app. Each account has its own storage keys, such as
`rasanote.favourites.1`, and its own photo folder. Logging out clears the data from the screen but keeps
it on the device, so it is there when the same user logs in again.

Code: `src/services/accountStorage.ts` and `src/features/journal/photoStorage.ts`.

### 3. Photos are copied into the app's own folder

I chose to copy each photo into storage that belongs to the app. The camera and gallery picker returns a
temporary path, which may stop working later. Having a separate copy also means that deleting a photo in
RasaNote does not delete the original from the gallery. When a photo is changed, the app copies the new
one and saves its name before it deletes the old copy, so a failed save does not lose the old photo.

Code: `src/features/journal/photoStorage.ts` and `savePhoto` in `src/features/journal/journalSlice.ts`.

## Testing

| Type | What was checked | Status |
|---|---|---|
| Automated (Jest) | 203 tests for validation, API replies, slices, saved data, photo steps and theme colours. The phone's storage, camera and files are replaced with test versions | Passing |
| Browser (Edge) | The full flow with two demo accounts, errors, screen widths and both themes. A refused camera permission was simulated | Done |
| Physical Android phone | SecureStore, app restarts, camera, gallery, permissions, photo files and dark mode | **Pending** |

There are no automated tests of the screens themselves. The Android test list and known issues are in
[docs/PROGRESS.md](docs/PROGRESS.md).

```powershell
npm.cmd test
npm.cmd run typecheck
npm.cmd run lint
```

## AI usage

I used ChatGPT and Claude Code for this assignment. [AI_USAGE.md](AI_USAGE.md) explains how, with an example
of output that I corrected.
