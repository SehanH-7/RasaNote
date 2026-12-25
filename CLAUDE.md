
# RasaNote — Claude Code Instructions

## Project

RasaNote is my individual IN3210 Mobile Application Development
assignment at the University of Moratuwa.

- Domain: Food & Recipes
- Personal twist: Personal notes & photos
- Purpose: Discover recipes, save favourites, and keep a personal
  cooking journal with notes and photos.

I am an undergraduate student. Explain important decisions and
code in clear language so I can demonstrate and explain the app.

## Requirements and references

- Read AGENTS.md and follow its Expo SDK, documentation,
  package installation and validation instructions.
- Read the assignment brief and RasaNote SRS in docs/ if available.
- The assignment brief takes priority over the SRS.
- If a document cannot be read, tell me. Do not invent requirements.
- Flag conflicts or missing requirements before implementing.
- Check package.json for the actual Expo SDK version.

## Technology

- React Native, Expo and TypeScript
- Expo Router with routes in src/app/ and layouts in _layout.tsx
- Redux Toolkit for application state
- RTK Query or async thunks for API requests
- DummyJSON for authentication
- TheMealDB for recipe data
- Expo SecureStore for native session storage
- Persistent local storage for favourites and journal data
- Expo ImagePicker for camera and gallery
- Expo-compatible Feather icons
- Jest and appropriate testing tools

Use the installed SDK's documentation before writing Expo or
React Native API code. Follow AGENTS.md for dependency installation
and validation. Ask before installing or changing dependencies.

Do not add a custom backend or paid services for this assignment.

## Features

### Authentication
- Login and registration with input validation.
- Show loading and helpful error states.
- Use DummyJSON and clearly document simulated registration
  if the API does not persist new users.
- Restore the native session securely on app launch.
- Protect app routes and support logout.
- If web preview needs a different storage approach, keep it
  separate from native secure storage and explain the limitation.

### Recipe discovery
- Home screen with recipe cards and images.
- Search recipes using TheMealDB.
- Fetch recipe details by typed recipe ID.
- Display ingredients, measurements and instructions.
- Handle loading, empty and error states.

### Favourites
- Add and remove favourite recipes.
- Provide Home and Favourites tabs.
- Persist favourites across app restarts.
- Show an empty state when no favourites exist.

### Personal cooking journal
- Add, edit and delete personal notes for a favourite recipe.
- Capture a photo or select one from the gallery.
- Handle permission requests and denied permissions.
- Allow users to remove saved photos.
- Persist notes and photos across app restarts.
- Show saved notes and photos on recipe details.
- Copy selected photos to persistent app storage rather than
  relying only on temporary picker URIs.

### UI and architecture
- Use a warm cream background, deep teal primary and coral accents.
- Define shared color, spacing and typography tokens.
- Use reusable components, accessible labels and touch targets.
- Support different screen sizes.
- Keep routes in src/app/ and non-route code outside it.
- Organize code by feature and use strong TypeScript types.
- Include loading, empty and error states where appropriate.
- Configure ESLint.

## Testing and deliverables
- At least three meaningful automated tests.
- README with setup, architecture, screenshots and three key
  design decisions.
- AI_USAGE.md with honest details of AI assistance and
  corrections made during development.
- A demo plan of no more than three minutes covering the app
  flow and a narrated code explanation.
- Test native-only features on Android before submission.
- Web preview is useful for early testing but does not prove
  native permissions, camera or secure storage work.

## Working environment
- Windows, VS Code and PowerShell.
- Use npm.cmd and npx.cmd in PowerShell.
- Start with web preview where practical because phone storage
  is limited.
- Follow AGENTS.md for Expo commands and SDK-compatible packages.
- Do not install an emulator or set up cloud builds without asking.

## Git and editing rules
- I manage Git myself.
- You may inspect git status, branch and diff.
- Do not stage, commit, push, merge, switch branches, reset,
  clean or run destructive commands.
- Do not overwrite unrelated work.
- Never expose or commit secrets.
- Do not claim tests passed unless you actually ran them.
- Ask before adding dependencies or making major changes.

## Implementation phases

1. Foundation: Expo Router, navigation, theme, Redux and
   shared components.
2. Authentication and session persistence.
3. Recipe API, home, search and details.
4. Persistent favourites.
5. Personal notes, photos and permissions.
6. Tests, lint, documentation and final review.

## First task

Inspect the existing project, AGENTS.md, this file and the
available documents. Check the current branch and working tree
without changing them.

Map the assignment requirements to the proposed features.
Explain how to migrate the blank Expo template to Expo Router.
Propose a folder structure, dependencies and phased plan.

Do not edit files or install packages until I approve the plan.

## After each approved phase
- Implement only the approved phase.
- List changed files and explain key decisions.
- Run the applicable checks and report actual results.
- Give me commands to test the app.
- Suggest a conventional commit message, but do not commit.
- Stop and wait for my review before continuing.