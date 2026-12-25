# RasaNote

A recipe discovery app with a personal cooking journal, built with React Native and Expo for the
IN3210 Mobile Applications Development assignment.

- **Domain:** Food & Recipes
- **Twist:** Personal notes & photos

## Features

| Feature | Status |
|---|---|
| Login, simulated registration, session restore and logout | Done |
| Browse recipes by category and search by name | Done |
| Recipe details with ingredients and numbered steps | Done |
| Favourites for each account, saved on the device | Done |
| Personal notes and photos on favourites | Not started |

The app has been tested in a browser. Testing on a physical Android phone is still pending.

## Setup

You need Node.js and npm. On Windows PowerShell, use `npm.cmd` and `npx.cmd`.

```powershell
npm.cmd install
npx.cmd expo start --web
```

Then open <http://localhost:8081>. On the Login screen, press **Fill in demo account** to use the
public DummyJSON test account.

Things to know:
- Registration is simulated. DummyJSON does not save new accounts, so they cannot log in.
- In the browser, refreshing the page logs you out, because login tokens are kept only in memory.

## Checks

```powershell
npm.cmd test
npm.cmd run typecheck
npm.cmd run lint
```

## Architecture

```text
src/
  app/            Screens and navigation (Expo Router)
    (auth)/       Login and Register
    (app)/        Signed-in area: Home and Favourites tabs, recipe details, profile
  components/     Shared UI, such as Button, Screen and StateView
  features/       Code grouped by feature: auth, recipes, favourites
  hooks/          Shared hooks
  services/       API access: TheMealDB and a small HTTP helper
  store/          Redux store and typed hooks
  theme/          Colours, spacing and typography
```

| Part | Technology |
|---|---|
| Navigation | Expo Router with protected routes and typed parameters |
| State | Redux Toolkit |
| Recipe requests | RTK Query with [TheMealDB](https://www.themealdb.com/) |
| Login | Async thunks with [DummyJSON](https://dummyjson.com/) |
| Forms and data checks | react-hook-form and Zod |
| Login tokens | SecureStore on phones, memory only in the browser |
| Favourites | AsyncStorage, with a separate key for each account |
| Tests | Jest |

Progress, known issues and the Android test list are in [docs/PROGRESS.md](docs/PROGRESS.md).
