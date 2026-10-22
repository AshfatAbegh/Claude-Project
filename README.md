# Stocky

A mobile-first calorie, macro, and weight tracker built with Vue 3 (Composition API) and Vite, backed by Firebase Authentication and Firestore.

The actual application lives in [`Stocky/StockyApp/`](./Stocky/StockyApp). See [`Stocky/StockyApp/spec.md`](./Stocky/StockyApp/spec.md) for the full product/technical spec and [`Stocky/CLAUDE.md`](./Stocky/CLAUDE.md) for architecture notes and coding standards.

## Repository structure

```
.
├── Stocky/
│   ├── StockyApp/       # the Vue 3 + Vite app (see below)
│   ├── firestore.rules  # Firestore security rules (per-user data isolation)
│   └── CLAUDE.md         # architecture notes & coding standards
└── README.md             # you are here
```

## Features

- Email/password and Google sign-in (Firebase Auth)
- Onboarding flow that calculates a daily calorie and macro goal from your stats, activity level, and target rate of weight change
- Daily food log split by meal (Breakfast / Lunch / Dinner / Snacks), with calories and macros tracked against your goal
- A personal food library so you don't have to re-enter the same foods
- Weight tracking over time
- Light / Dark / System theme toggle (Settings → Appearance), persisted across sessions
- Per-user data isolation enforced by Firestore security rules

## Tech stack

- [Vue 3](https://vuejs.org/) (`rc` / Vapor-capable release line) + `<script setup>` Composition API only
- [Vite](https://vite.dev/) for dev server and build
- [Pinia](https://pinia.vuejs.org/) for state management
- [vue-router](https://router.vuejs.org/) with an auth + onboarding route guard
- [Firebase](https://firebase.google.com/) (Authentication + Firestore)
- [Tailwind CSS v4](https://tailwindcss.com/) for styling, with shared CSS variables as design tokens
- [Vitest](https://vitest.dev/) + [@vue/test-utils](https://test-utils.vuejs.org/) for unit tests
- [Playwright](https://playwright.dev/) for end-to-end tests

## Prerequisites

- Node.js `^22.18.0` or `>=24.12.0` (see `engines` in `Stocky/StockyApp/package.json`)
- npm (ships with Node)
- A [Firebase](https://console.firebase.google.com/) project with:
  - **Authentication** → Email/Password sign-in enabled (and Google sign-in, if you want "Continue with Google" to work)
  - **Firestore Database** created
- [Firebase CLI](https://firebase.google.com/docs/cli) (`npm install -g firebase-tools`) — only needed to deploy `firestore.rules`
- (Optional, for e2e tests) a real Firebase user account to log in with

All commands below are run from `Stocky/StockyApp/` unless noted otherwise.

## 1. Install dependencies

```sh
cd Stocky/StockyApp
npm install
```

## 2. Configure Firebase

1. Copy the example env file:

   ```sh
   cp .env.example .env
   ```

2. In the [Firebase console](https://console.firebase.google.com/), open your project → Project settings → General → "Your apps" → add/select a Web app, and copy its config values into `.env`:

   ```
   VITE_FIREBASE_API_KEY=
   VITE_FIREBASE_AUTH_DOMAIN=
   VITE_FIREBASE_PROJECT_ID=
   VITE_FIREBASE_STORAGE_BUCKET=
   VITE_FIREBASE_MESSAGING_SENDER_ID=
   VITE_FIREBASE_APP_ID=
   ```

3. In Firebase Authentication, enable the **Email/Password** sign-in provider (and **Google**, if desired).
4. Create a **Firestore Database** in the Firebase console if you haven't already (any region/mode works for development).

`.env` is gitignored — never commit real Firebase credentials.

## 3. Deploy Firestore security rules

The security rules live at `Stocky/firestore.rules` and restrict every user to reading/writing only their own `users/{userId}` subtree. Deploy them from `Stocky/`:

```sh
cd Stocky
firebase deploy --only firestore:rules
```

(Requires `firebase login` and the Firebase CLI to be pointed at the same project as your `.env` config — run `firebase use --add` once if you haven't linked this folder to a project yet.)

## 4. Run the app

```sh
cd Stocky/StockyApp
npm run dev
```

Starts the Vite dev server with hot module reload, by default at `http://localhost:5173`.

Other app commands:

```sh
npm run build      # production build to dist/
npm run preview    # preview the production build locally
npm run format     # format src/ with Prettier
```

## 5. Run the tests

### Unit tests (Vitest)

```sh
npm run test         # run once
npm run test:watch   # watch mode
```

Run a single file: `npx vitest run src/utils/__tests__/macros.test.js`
Run a single test by name: `npx vitest run -t "clamps above 100%"`

Covers the pure utils (`date.js`, `units.js`, `macros.js`, `calorieCalculator.js`) and the Pinia stores, with the Firestore `services/*` layer mocked via `vi.mock` — no real Firebase calls happen in unit tests.

### End-to-end tests (Playwright)

The e2e suite drives a real logged-in session against your dev server, so it needs real credentials for a test account in your Firebase project.

1. Copy the example env file and fill in a real test account's credentials:

   ```sh
   cp .env.test.example .env.test
   ```

   ```
   E2E_EMAIL=
   E2E_PASSWORD=
   ```

2. Make sure the dev server is reachable (Playwright will start `npm run dev` automatically if it isn't already running on `http://localhost:5173`).
3. Run the suite:

   ```sh
   npm run test:e2e
   ```

`.env.test` is gitignored — never commit real credentials.

## Project structure (`Stocky/StockyApp/`)

```
StockyApp/
├── src/
│   ├── assets/        # global CSS, design tokens (incl. dark mode variables)
│   ├── components/
│   │   ├── base/      # generic primitives (BaseButton, BaseInput, ...)
│   │   └── <feature>/ # feature-specific reusable pieces
│   ├── composables/    # reusable composition functions
│   ├── router/         # vue-router + auth/onboarding guard
│   ├── services/       # all Firebase Auth/Firestore calls (never called directly from components)
│   ├── stores/         # Pinia stores (auth, dailyLog, foodLibrary, weight, theme)
│   ├── utils/           # pure helper functions
│   └── views/           # route-level pages
├── tests/               # Playwright e2e specs
├── spec.md              # full product/technical spec
└── playwright.config.js
```

## Coding standards

See [`Stocky/CLAUDE.md`](./Stocky/CLAUDE.md) and `spec.md` §6 for full detail. In short:

- Composition API only — `<script setup>` for every component, no Options API, no mixins
- Reusable UI goes in `src/components/` (`components/base/` for generic primitives); route pages go in `src/views/`
- Props/emits always declared via `defineProps`/`defineEmits`
- State in Pinia stores; all Firestore/Auth access isolated in `src/services/`
- Mobile-first styling using shared CSS variables, not scattered hardcoded colors
- Run `npm run format` before committing

## Deployment

The app is a static Vite build (`npm run build` → `dist/`) and can be deployed to any static host (e.g. Vercel, Netlify, Firebase Hosting). Whichever host you use, set the same `VITE_FIREBASE_*` environment variables there as in your local `.env`.
