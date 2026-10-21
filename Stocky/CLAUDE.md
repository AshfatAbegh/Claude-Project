# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository structure

- `StockyApp/` — the actual project: a Vue 3 + Vite single-page calorie/macro/weight tracker, implemented per `StockyApp/spec.md`.
- `Stocky/` — empty, reserved for future use.
- `firestore.rules` — Firestore security rules (users can only read/write their own `users/{userId}` subtree).

All commands below are run from `StockyApp/`.

## Commands

```sh
npm install         # install dependencies
npm run dev         # start Vite dev server with HMR
npm run build       # production build to dist/
npm run preview     # preview the production build locally
npm run format      # format src/ with Prettier (--write)
npm run test        # run the Vitest suite once
npm run test:watch  # run Vitest in watch mode
```

Run a single test file: `npx vitest run src/utils/__tests__/macros.test.js`. Run a single test by name: `npx vitest run -t "clamps above 100%"`. There is no lint script configured yet.

### Tests

Vitest (`jsdom` environment, configured in `vite.config.js`'s `test` block) with `@vue/test-utils` installed for future component tests. Test files live beside the code they cover, under `__tests__/` (e.g. `src/utils/__tests__/macros.test.js`, `src/stores/__tests__/dailyLog.test.js`). Current coverage: the pure utils (`date.js`, `units.js`, `macros.js`, `calorieCalculator.js`) and the Pinia stores (`dailyLog`, `foodLibrary`) with the Firestore `services/*` layer mocked via `vi.mock` — no real Firebase calls happen in tests. Auth is faked by directly setting `useAuthStore().user` rather than calling `login`/`register`. No component or router tests yet.

### Firebase setup

Copy `.env.example` to `.env` and fill in your Firebase project's web config (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId) from the Firebase console. Enable Email/Password sign-in under Authentication, and create a Firestore database. Deploy `firestore.rules` from the `Stocky/` root (`firebase deploy --only firestore:rules`) so users can only access their own data.

## Architecture notes

- Vue 3 using the `rc` (Vapor-capable) release line — `package.json` pins `vue` and all `@vue/*` subpackages to `rc` via `overrides`. Be mindful that APIs/behavior may differ from stable Vue 3 when consulting docs or adding dependencies.
- Vite config (`vite.config.js`) defines the `@` alias pointing to `src/`; use `@/...` imports instead of relative paths across directories.
- Entry point is `src/main.js` → mounts `src/App.vue`, installs Pinia and `vue-router`, and calls `useAuthStore().init()` to start the Firebase auth listener before the app renders.
- `vue-router` (`src/router/index.js`) has a global `beforeEach` guard: unauthenticated users are redirected to `/login`; authenticated users without a Firestore profile are redirected to `/onboarding`; the main app shell (`AppLayout`) requires both auth and a completed profile.
- `Pinia` stores live in `src/stores/`: `auth` (user/profile/session), `foodLibrary` (personal food items), `dailyLog` (per-date log entries, keyed by date string), `weight` (weight entries).
- All Firestore/Auth calls are isolated in `src/services/` (`firebase.js`, `authService.js`, `userService.js`, `foodItemService.js`, `logEntryService.js`, `weightEntryService.js`) — stores call these, components never call Firestore directly.
- Logged food entries snapshot nutrition values at log time (see spec.md §3) so later edits to a food library item don't retroactively change past days.

## Coding standards

Full details in `StockyApp/spec.md` (section 6: "Coding Standards & Component Hierarchy"). Summary:

- **Composition API only** — use `<script setup>` for every component; no Options API, no mixins (use `composables/` instead).
- **Component order:** `<script setup>` → `<template>` → `<style scoped>`.
- **Separate reusable pieces:** anything used more than once (or likely to be) goes in `src/components/` — generic primitives under `components/base/` (e.g. `BaseButton.vue`), feature-specific reusable pieces under a feature subfolder (e.g. `components/food/`). Route-level pages live in `src/views/`, not `components/`.
- **Naming:** multi-word PascalCase filenames; base/primitive components prefixed `Base`.
- **Props/emits:** always declare via `defineProps`/`defineEmits` with validation; never mutate a prop directly.
- **State:** Pinia stores in `src/stores/`; Firestore access isolated in `src/services/`, never called directly from components.
- **Styling:** mobile-first (base styles for small screens, `min-width` media queries up), shared CSS variables for design tokens — no scattered hardcoded colors/spacing.
- **Keep `App.vue` logic-free** — it should only compose layout/router view.
- Run `npm run format` before committing.

When adding new Vue components or features to `StockyApp/`, follow these standards and the project structure laid out in `StockyApp/spec.md` section 6.1.
