# RasaNote progress

| Phase | Status |
|---|---|
| 1. Foundation | Complete, merged into `develop` |
| 2. Authentication and session | Complete, merged into `develop` |
| 3. Recipe API, home, search and details | Complete, merged into `develop`. Not tested on a phone yet |
| 4. Persistent favourites | Complete, merged into `develop`. Not tested on a phone yet |
| 5. Personal notes, photos and permissions | Complete, merged into `develop`. Not tested on a phone yet |
| 6. Dark mode bonus and unsaved note warning | Complete, merged into `develop`. Not tested on a phone yet |
| 7. Submission documents and final review | In progress on `docs/submission-preparation` |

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
In Expo Go, camera permission and "Open settings" (checks 11 to 13) belong to Expo Go, not to RasaNote.

1. Log in, fully close the app and reopen it. Home should open without logging in.
2. Log out, fully close the app and reopen it. Login should open.
3. Log in, turn on airplane mode and reopen the app. You should still be signed in.
4. Log in, wait more than 60 minutes and reopen the app. You should still be signed in.
5. Check that the keyboard does not cover the lower fields on Register.
6. Check that the Android back button on Home does not return to Login.
7. Add favourites, fully close the app and reopen it. They should still be there.
8. Log out and log in with another account. Its favourites should be separate. The first list should
   return when you log back in to the first account.
9. Tap hearts on the cards. They should be easy to hit and should never open the recipe.
10. Turn on airplane mode and open Favourites. The saved recipes should still be listed.
11. Take a photo for a favourite. Android should ask for camera permission, and the photo should show.
12. Refuse the camera permission. The app should explain it, and the gallery should still work.
13. Refuse it until Android stops asking. "Open settings" should open the RasaNote settings.
14. Choose a photo from the gallery, and also cancel both the camera and the gallery.
15. Add a note and photo, fully close the app and reopen it. Both should still be there.
16. Delete the original from the gallery. The photo in RasaNote should stay.
17. Change and remove a photo. The original in the gallery should not be deleted.
18. Check that the keyboard does not cover the note field.
19. Turn on "Don't keep activities" in the developer options and take a photo. The app should not
    crash. The photo may be lost (see the known limits of Phase 5).
20. Choose Dark on the Profile screen. Check every screen, the status bar, the keyboard and the
    phone's navigation buttons.
21. Fully close the app and reopen it. It should still be dark, also on Login after logging out.
22. Choose System and change the phone's own dark mode setting. The app should follow it.
23. Set the phone to dark and choose Light in the app, then the other way round. The app's choice
    should win.
24. Type a note without saving and leave with the header arrow, Android's back button and the back
    swipe. The app should ask each time. "Keep editing" should keep the text.

### Open issues
- **Deadline:** the brief says 13 December 2026. The lecturer has been told about the laptop problem.
- **Android:** nothing has been tested on a phone or emulator yet.
- **Expo Go:** the Expo CLI reports the Feather icon package as incompatible because it contains
  native folders. Expo says these icon packages work in Expo Go. Check this on a phone.
- **Security audit:** `npm audit` reports moderate issues inside Expo's own packages, and high ones
  inside the Jest test tools (`parse5`), which are not part of the app. Do not run
  `npm audit fix --force`, because it would downgrade Expo to SDK 52.
- **Web back button:** it is 30 px high in the browser header, below the 48 target. Check its size
  on Android.

## Phase 3: Recipe discovery (started 25 December 2026)

| Checkpoint | Status |
|---|---|
| 1. Recipe types, API service and tests | Complete, committed |
| 2. Home: recipe cards, categories and search | Complete, committed |
| 3. Recipe details | Complete, merged |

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
- Some recipes have headings such as "Notes" on their own line. Checkpoint 3 shows them without a
  number.

### Checkpoint 2 completed
- Home shows recipe cards with a photo, title and "Category · Origin". A missing origin or photo is
  handled.
- Category row with "All" and the 14 TheMealDB categories.
- Search by name. It waits 0.4 seconds after typing stops, so it does not send a request per letter.
- Loading, empty and error states. "Try again" reloads the recipes, and the categories if they failed.
- If only the categories fail, the recipes still show and the categories can be reloaded.
- Two columns on phones and three on wider screens.
- New shared parts: `SearchField`, `useDebouncedValue`, and a `scrollable` option on `Screen`.
- "Open sample recipe" was removed. No packages were added.

### How search and categories work together
TheMealDB returns at most 25 search results and cannot search inside a category. With a category
chosen, the app loads that whole category and filters the titles on the device, so nothing is missed.
With "All" chosen, TheMealDB does the search and the app says "First 25 recipes" when the limit is hit.

### Checkpoint 2 check results

| Check | Result |
|---|---|
| TypeScript | Passed |
| ESLint | Passed |
| Jest | 81 tests passed in 9 files, 14 of them new |
| Browser (headless Edge, real TheMealDB) | Browsing, search, categories, card navigation, back and keyboard use worked with no console errors |
| Browser with faked failures | Offline, server error, missing data and categories-only failure worked |
| Screen widths 320, 390, 844 and 1280 | Nothing overflowed |
| Android JavaScript bundle | Built successfully, but not run on a device |

The Jest tests cover the card text, filtering and messages. The screen itself was checked in the
browser, because component tests need React Native Testing Library, which is not installed.

### Checkpoint 3 completed
- Details receives only the recipe ID and loads the recipe itself.
- It shows the photo, title, "Category · Origin", ingredients with measurements and numbered steps.
- Loading, "Recipe not found", and error with "Try again" states.
- Missing details leave no empty labels. A section with no content is hidden, and a missing photo
  shows an icon.
- Headings inside the instructions are shown in bold without a number.
- No packages were added and the Home cards did not change.

### How instructions are split
TheMealDB sends the instructions as one block of text and does not mark headings. The rules are in
`src/features/recipes/instructions.ts`:
- Each line is one step, in the original order. Only step markers such as "step 1" or "▢" are removed,
  and the app adds its own numbers.
- A line counts as a heading if another line follows it, it has 60 characters or fewer, and it ends
  with a colon, is one word, is in capitals or is in Title Case.

Checked on 790 real recipes: 224 headings were found in 87 recipes, and no words were lost.

Known limits:
- A heading written like a sentence, such as "Almond filling", still gets a number.
- A short instruction ending with a colon, such as "Stir in:", is shown as a heading.
- A few recipes break one sentence over several lines, or list ingredients in the instructions. Each
  line gets its own number.
- Steps under "Notes" or "Pro Tips" continue the same numbering.

### Checkpoint 3 check results

| Check | Result |
|---|---|
| TypeScript | Passed |
| ESLint | Passed |
| Jest | 98 tests passed in 10 files, 17 more than checkpoint 2 |
| Browser (headless Edge, real recipes) | Opening from a card, headings, numbering and back worked with no console errors |
| Browser with faked replies | Loading, not found, offline, server error, retry and missing details worked |
| Screen widths 320, 390 and 1280 | Nothing overflowed |
| Android JavaScript bundle | Built successfully, but not run on a device |

## Phase 4: Persistent favourites (started 26 December 2026)

| Checkpoint | Status |
|---|---|
| Storage foundation: favourite state, storage and tests | Complete |
| 1. Reusable heart button with error feedback | Complete |
| 2. Hearts on recipe cards and Details | Complete |
| 3. Favourites tab | Complete |
| 4. Full browser check and extra tests | Complete |
| 5. Documentation and final checks | Complete |

### Storage foundation
- Installed `@react-native-async-storage/async-storage` 2.2.0, the version Expo SDK 58 recommends.
- Add, remove and check favourites by recipe ID, in `src/features/favourites/`.
- Favourites load after login and after a restored session.

### How favourites are stored
- **Separate accounts:** each account has its own storage key, such as `rasanote.favourites.1`. The
  list in Redux is emptied on logout and login, and a late result for another account is ignored.
- **After logout:** the saved list stays on the phone and returns when that user logs in again.
- **What is saved:** the recipe ID, title, image link, category and origin, as SRS section 6.1 suggests.
  The Favourites tab can then show its cards without a request for each recipe.
- **Tokens:** login tokens stay in SecureStore. AsyncStorage is not encrypted and holds only recipes.
- **One change at a time:** storage changes wait for each other, so quick taps cannot lose a favourite.

### How problems are handled

| Problem | Result |
|---|---|
| Nothing saved | Empty list |
| Damaged text | Empty list, replaced at the next save |
| One damaged item | Skipped, and the other favourites are kept |
| Storage cannot be read | Status is `failed`, nothing is overwritten, and loading can be tried again |
| A change cannot be saved | The list stays as it was and a message is returned for the screen to show |

### Heart button and Favourites tab
- The heart is on the Home cards, search results, Details and the Favourites tab. All of them update
  together because they read the same Redux state.
- On a card, the heart sits beside the area that opens the recipe, not inside it. Tapping the heart
  never opens the recipe.
- The heart changes only after the favourite is saved. If saving fails, a dialog offers "Try again".
- Feather has no filled heart, so the circle behind it turns coral instead.
- The Favourites tab shows the saved card details, newest first. It opens without internet, but
  photos and Details still need a connection.
- It has loading, empty and error states. The error says that the favourites were not deleted.

### Final check results

| Check | Result |
|---|---|
| TypeScript | Passed |
| ESLint | Passed |
| Jest | 122 tests passed in 12 files |
| `expo-doctor` | 20 of 20 checks passed |
| Browser (headless Edge, two real demo accounts) | Add, open the tab, open Details, remove, reload, switch accounts, offline, storage errors and the Enter key worked with no console errors |
| Screen widths 320, 390 and 1280 | Nothing overflowed |
| Android JavaScript bundle | Built successfully, but not run on a device |

**Physical Android testing is still pending.** The browser uses `localStorage` for AsyncStorage, so
these results do not prove that favourites survive a restart on a phone. See the Android checks above.

There are no automated tests for the screens themselves, because React Native Testing Library is not
installed.

## Phase 5: Personal notes and photos (26 December 2026)

| Checkpoint | Status |
|---|---|
| 1. Storage for notes and photo names, with tests | Complete |
| 2. Note editing on Details | Complete |
| 3. Camera, gallery, permissions and photo files | Complete |
| 4. Photo preview, replacement and removal | Complete |
| 5. Full browser check, documentation and final checks | Complete |

### What was added
- "My journal" on Details. Favourites can have one note (up to 1000 characters) and one photo.
- Notes can be added, edited and deleted. If saving fails, the typed text stays on the screen.
- Photos can be taken, chosen, opened in full, changed and removed.
- Removing a favourite that has a note or photo asks first and names what will be deleted (SRS FR-26).
- Installed `expo-image-picker` 58.0.10 and `expo-file-system` 58.0.18, the versions for SDK 58.

### How the journal is stored
- **Separate accounts:** notes use a key such as `rasanote.journal.1`, and photos a folder such as
  `journal-photos/1`. The storage rules are shared with favourites in `src/services/accountStorage.ts`.
- **Our own copy:** the picker returns a temporary file. The app copies it to its document folder and
  saves only the file name, because the full path can change when the app is updated.
- **Safe order:** copy the new photo, save its name, then delete the old file. If a step fails, the
  old photo is kept.
- **Gallery photos:** the app deletes files only from its own folder, never from the gallery.

### How problems are handled

| Problem | Result |
|---|---|
| User cancels the camera or gallery | Nothing changes and no error is shown |
| Camera permission denied | Explained, and the gallery still works |
| Android no longer asks for permission | An "Open settings" button is shown |
| No camera, or it cannot open | The message suggests the gallery |
| Photo cannot be copied or saved | The old photo is kept and the new copy is deleted |
| Photo file is missing | A placeholder is shown, and the photo can be changed or removed |
| Journal cannot be read | "Try again" is shown and nothing is overwritten |

The gallery needs no permission, because the phone's own photo picker shares only the chosen photo.
The microphone permission that ImagePicker normally adds is turned off in `app.json`.

### Known limits
- Details needs internet to load the recipe, so notes cannot be read offline.
- Leaving Details while writing a note lost the unsaved text. Fixed in Phase 6.
- Android can close the app while the camera is open if memory is low. That photo is then lost and
  must be taken again. ImagePicker's `getPendingResultAsync` could recover it later.
- If the app is closed in the middle of saving, an unused photo file can stay in the app's folder.
- Android's or iCloud's own phone backup may include app data. RasaNote itself does not upload it.

### Final check results

| Check | Result |
|---|---|
| TypeScript | Passed |
| ESLint | Passed |
| Jest | 155 tests passed in 16 files, 33 of them new |
| `expo-doctor` | 20 of 20 checks passed |
| Browser (headless Edge, two real demo accounts) | Notes, photos, cancelling, storage errors, missing files, switching accounts and the Enter key worked with no console errors |
| Browser with a simulated permission answer | Denied and "do not ask again" messages worked |
| Screen widths 320, 390 and 1280 | Nothing overflowed |
| Android JavaScript bundle | Built successfully, but not run on a device |

**Physical Android testing is still pending** for the camera, gallery, permission windows, photo files
and restarts. In the browser, "Take photo" opens a file window, permission is always granted and
photos are kept in memory, so these results do not prove that they work on a phone.

## Phase 6: Dark mode bonus and unsaved notes (26 December 2026)

The brief offers up to 5 bonus marks for **one** extra feature. The one chosen is "A dark mode toggle
that is remembered after restart."

| Checkpoint | Status |
|---|---|
| 1. Light and dark colours, saved preference and tests | Complete |
| 2. Theme on every screen, and the picker on Profile | Complete |
| 3. Warning before leaving with an unsaved note | Complete |
| 4. Full check of both themes and documentation | Complete |

### How the theme works
- The user chooses System, Light or Dark under "Appearance" on the Profile screen. System is the
  default and follows the phone.
- `src/theme/colors.ts` has one list of colours for each theme. The light colours did not change.
- Components read the colours with `useTheme` or `createThemedStyles`, so they redraw when the theme
  changes.
- The choice is in Redux and is saved in AsyncStorage under `rasanote.theme`. It belongs to the phone,
  not to an account, so Login uses it too.
- `app.json` now has `"userInterfaceStyle": "automatic"`. With the old value, `light`, the app could not
  see the phone's dark mode.
- No packages were added.

### How problems are handled

| Problem | Result |
|---|---|
| Nothing saved, or a damaged value | Follows the phone |
| The choice cannot be read | The app still opens and follows the phone |
| The choice cannot be saved | The theme changes, and a message says it will reset when the app closes |

### Unsaved notes
- Leaving Details with a changed note asks "Discard your changes?", with "Discard" and "Keep editing".
- It does not ask if nothing changed or only spaces were added.
- It uses Expo Router's `usePreventRemove`. In the browser, refreshing the page also asks.

### Problems fixed
- In dark mode, the browser's keyboard focus outline was black and could not be seen.

### Known limits
- Removing the heart while writing a note, or closing the whole app, still loses the unsaved text.
- The launch screen has no dark version, so it may look light for a moment.
- Expo recommends the `expo-system-ui` package for `userInterfaceStyle` in Android builds. It is not
  installed. Expo's Android template already follows the phone, so System should work. Check this if
  you build an APK.
- Not done on purpose: offline recipes, and recovering a photo if Android closes the app while the
  camera is open. See the known limits of Phase 5.

### Final check results

| Check | Result |
|---|---|
| TypeScript | Passed |
| ESLint | Passed |
| Jest | 203 tests passed in 20 files, 48 of them new |
| `expo-doctor` | 20 of 20 checks passed |
| Browser: themes (headless Edge) | System, Light and Dark, live changes, refresh, logout and a second account worked with no console errors |
| Browser: contrast in both themes | All text at least 4.5:1 and icons at least 3:1 on the screens checked |
| Browser: unsaved notes | Header arrow, browser back, refresh, failed save, discard and keep editing worked |
| Browser: Phase 5 tests repeated in dark mode | Favourites, notes, photos and separate accounts still worked |
| Screen widths 320 and 1280 | Nothing overflowed |
| Android JavaScript bundle | Built successfully, but not run on a device |

**Physical Android testing is still pending** for the theme and the unsaved note warning, and for the
camera, gallery, permissions and photo files.

## Phase 7: Submission preparation (26 December 2026)

| Checkpoint | Status |
|---|---|
| 1. README | Done, except "Key decisions", which I must write in my own words |
| 2. `AI_USAGE.md` | Waiting for my own details |
| 3. Demo video | Script ready in [DEMO_SCRIPT.md](DEMO_SCRIPT.md). Not recorded |
| 4. Final verification | Done, except the phone tests |

### Final check results

| Check | Result |
|---|---|
| Fresh copy, following the README | `npm install` step (run as `npm ci`), typecheck, lint and tests passed |
| TypeScript and ESLint | Passed |
| Jest | 203 tests passed in 20 files |
| `expo-doctor` | 20 of 20 checks passed |
| Secrets in the tracked files | None found. The only login details are DummyJSON's public demo account |
| Generated files in Git | None found |
| Physical Android phone | **Pending** |

## Still needed for submission
- "Key decisions" in the README: at least three, in my own words.
- `AI_USAGE.md`: what I used AI for, and at least one case where I corrected or changed its output.
- The Android checks listed above.
- The demo video, 3 minutes or less.
- Merge the final work into `main`. It is the branch GitHub shows first, and it still has only the
  blank Expo template.
