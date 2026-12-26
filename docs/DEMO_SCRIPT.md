# Demo video script

The brief asks for a video of **3 minutes or less** in two parts: the app flow (about 1 minute), then a
narrated code walkthrough (about 2 minutes). This plan is 2 minutes 55 seconds, so there is little
time to spare.

Change the wording to how you normally speak. You should be able to explain every line you show.

## Before recording

- Record on an Android phone, because the brief asks for an app restart. In the browser, a refresh
  logs you out and removes photos, so it does not show the same thing.
- Test the whole flow on the phone first. Only say that something works if you have seen it work.
- Remove all favourites, set Appearance to **Light**, then log out.
- Put one food photo in the gallery. Turn off notifications.
- In VS Code, use a large font and open these files in this order:
  1. `src/app/_layout.tsx`
  2. `src/app/(app)/recipe/[id].tsx`
  3. `src/services/recipesApi.ts`
  4. `src/features/auth/authSlice.ts`
  5. `src/features/auth/tokenStorage.ts`
  6. `src/services/accountStorage.ts`
  7. `src/features/journal/photoPicker.ts`
  8. `src/features/journal/journalSlice.ts`
  9. `src/features/journal/photoStorage.ts`
- Run `npm.cmd test` in the terminal and leave the result on the screen.

If you use Expo Go, keep `npx.cmd expo start` running. To restart the app, close Expo Go from the
recent apps list and open RasaNote again. Camera permission will be requested for Expo Go, not for
RasaNote.

## Part 1: App flow (0:00 to 1:05)

| Time | Show | Say |
|---|---|---|
| 0:00 | Login. Press **Fill in demo account**, then **Log in** | "This is RasaNote, a recipe app with a personal cooking journal. I'll log in with a DummyJSON demo account." |
| 0:08 | Home. Scroll, then tap a category | "Home loads recipes from TheMealDB. I can browse by category or search by name." |
| 0:17 | Open a recipe and scroll to the ingredients. Go back to the top and tap the heart | "Details shows the ingredients and steps. I'll add this one to my favourites." |
| 0:27 | Go back. Tap the name, then **Dark** | "My bonus feature is dark mode, which I can change here." |
| 0:33 | Close the app fully from the recent apps list. Open it again | "Now I'll close the app completely and open it again." |
| 0:41 | The app opens in dark mode. Open **Favourites** | "I'm still logged in, dark mode is still on, and my favourite is still here." |
| 0:47 | Open the favourite. **Add a note**, type "Less sugar", **Save note**. **Choose photo** and pick the food photo | "My twist is personal notes and photos. I can write what I changed, and add a photo from the camera or gallery." |
| 1:01 | Show the note and photo together | "Both are saved with this recipe." |

## Part 2: Code walkthrough (1:05 to 2:55)

Line numbers may move if the code changes, so check them before recording.

| Time | Show | Say |
|---|---|---|
| 1:05 | The `src` folder, then `src/app/_layout.tsx`, `RootNavigator`, lines 46 to 51 | "RasaNote uses Expo and TypeScript, with the code grouped by feature. Expo Router handles navigation. These guards show the login screens or the main app, depending on the login status." |
| 1:19 | `src/app/(app)/recipe/[id].tsx`, `RecipeDetailsScreen`, lines 11 to 13 | "Details receives only a typed recipe ID, and loads the recipe itself." |
| 1:26 | `src/services/recipesApi.ts`, `recipesApi`, lines 23 to 48 | "Recipe requests use RTK Query, which gives me caching, loading and error states. Zod checks every reply." |
| 1:37 | `src/features/auth/authSlice.ts`, `login`, lines 31 to 45 | "Login uses a Redux Toolkit thunk because it has two steps: call DummyJSON, then save the tokens." |
| 1:46 | `src/features/auth/tokenStorage.ts`, `saveSession`, line 11 | "Tokens go into SecureStore, which is encrypted." |
| 1:51 | `src/services/accountStorage.ts`, `createAccountList`, lines 8 to 22 | "Favourites and notes use AsyncStorage, with a separate key for each account, so people sharing a phone don't see each other's." |
| 1:59 | `src/features/journal/photoPicker.ts`, `pickPhoto`, lines 18 to 24 | "Now my twist. This function asks for camera permission. If it's refused, the app explains why, and the gallery still works." |
| 2:10 | `src/features/journal/journalSlice.ts`, `savePhoto`, lines 82 to 101 | "The picker only gives a temporary file. So this thunk copies the photo, saves its name, and only then deletes the old one. If a step fails, the old photo is still there." |
| 2:25 | `src/features/journal/photoStorage.ts`, `savePhoto`, lines 13 to 27 | "The copy goes into the app's own folder for that account. The original in the gallery is never changed." |
| 2:34 | The terminal with the Jest result, then the test "keeps the old photo and deletes the new copy when saving fails" in `journalSlice.test.ts` | "Jest tests cover validation, the API, saved data and these photo steps, including what happens when saving fails." |
| 2:46 | The app with the note and photo | "That's RasaNote: find a recipe, save it, and remember how you cooked it. Thank you." |
| 2:55 | End | |

## If it is too long

Cut in this order: the category tap at 0:08, the `photoStorage.ts` shot at 2:25, then the closing line.
Do not cut the restart, the twist or the narration, because the brief asks for them.

## Check against the brief

| The brief asks for | Where |
|---|---|
| Login, list, details, add favourite | 0:00 to 0:27 |
| Restart the app, favourites still there | 0:33 to 0:47 |
| Twist feature | 0:47 to 1:05 |
| Technologies and where each is used: navigation, state, API, storage, testing | 1:05 to 1:59 and 2:34 |
| How the twist works in the code | 1:59 to 2:34 |
| Voice narration, 3 minutes or less | Whole video |
