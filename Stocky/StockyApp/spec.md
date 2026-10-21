# Calorie Tracker App — Spec

Mobile-first web app for tracking daily calorie/macro intake across meals (breakfast, lunch, dinner, snacks), with a personal reusable food library and body weight tracking.

## 1. Tech Stack

- **Frontend:** Vue 3 (mobile-first responsive CSS; UI component library TBD — see Open Questions)
- **Auth:** Firebase Authentication (email/password at minimum)
- **Database:** Firestore
- **Hosting:** Firebase Hosting (suggested, not finalized)

## 2. User Flows

### 2.1 Sign Up / Login / Logout
- Sign up with email + password (Firebase Auth)
- Login with email + password
- Sign up / login with Google (one-tap account creation on first use; same flow leads to Onboarding if no profile exists yet)
- Logout from Settings/Profile

### 2.2 Onboarding (first login only)
- Prompt new users for: gender, age, height (cm or ft/in), current weight (kg or lb), and activity level
- A "Compare rates" panel lets the user toggle between maintain / lose 0.5–2 lb per week / gain 0.5–1 lb per week, showing the resulting daily calorie goal for each option (Mifflin-St Jeor BMR × activity multiplier, adjusted ±500 kcal/day per lb/week of target rate)
- Macro goals (protein/carbs/fat in grams) are auto-calculated from the chosen calorie goal using a 30% protein / 40% carbs / 30% fat split
- The entered current weight is also saved as the user's first Weight Tracker entry
- Everything (profile details, calorie goal, macros) is editable later from Settings, which recalculates the goal the same way

### 2.3 Dashboard / Daily Log (home screen)
- Date selector: prev/next day arrows + "jump to today" button
- Daily summary: calories consumed vs. goal, macro breakdown (protein/carbs/fat consumed vs. goal)
- Four read-only meal sections: Breakfast, Lunch, Dinner, Snacks — each lists logged items with name, quantity, calories and a per-entry delete action. No per-meal "+" button — all logging goes through the global Log Food flow (2.4)

### 2.4 Log Food (global flow, via bottom-nav "+")
- Reached via the "Log Food" button in the bottom nav (not per-meal) — opens a dedicated full-page flow, not a modal
- Step 1 — find the food:
  - Autocomplete-style search over the user's own food library only (Firestore scoping already restricts this — no other user's items are ever queried or shown)
  - OR switch to "New food" to create a food item (name, calories per serving, protein/carbs/fat per serving, serving unit) — saves it to the personal library
- Step 2 — log it: pick the meal (breakfast/lunch/dinner/snacks) and enter the quantity (servings), then confirm to log and return to the dashboard

### 2.5 Edit/Delete a Logged Entry
- From the daily log, delete an entry directly from its meal section
- Deleting only affects that day's log, not the food library item

### 2.6 Manage Food Library
- Dedicated screen listing all personal food items
- Edit a food item's nutrition values (name, calories, macros, serving unit)
- Delete a food item from the library
- **Important:** editing or deleting a library item does NOT retroactively change past logged entries — entries snapshot nutrition values at the time they were logged

### 2.7 Settings / Profile (includes Weight Tracking)
- Edit daily calorie/macro goals (via the same recalculation flow as onboarding)
- Weight Tracking lives here, not as a separate tab: log a weight entry (date + value), view weight history as a list with delta vs. previous entry, edit/delete past entries
- Edit weight unit preference
- Logout

## 3. Data Model (Firestore)

```
users/{userId}
  - email
  - gender: "male" | "female"
  - age: number
  - heightCm: number            // canonical storage unit; UI toggles cm / ft-in for display
  - activityLevel: "sedentary" | "light" | "moderate" | "active" | "very_active"
  - weeklyRateLb: number        // positive = lose, negative = gain, 0 = maintain; canonical unit is lb
  - dailyCalorieGoal: number    // auto-calculated via Mifflin-St Jeor BMR x activity multiplier, adjusted for weeklyRateLb
  - macroGoals: { proteinG: number, carbsG: number, fatG: number }  // auto-calculated 30/40/30 split of dailyCalorieGoal
  - weightUnit: "kg" | "lb"
  - createdAt

users/{userId}/foodItems/{foodItemId}
  - name: string
  - caloriesPerServing: number
  - proteinPerServing: number
  - carbsPerServing: number
  - fatPerServing: number
  - servingUnit: string   // e.g. "slice", "g", "cup"
  - createdAt

users/{userId}/logEntries/{entryId}
  - date: string (YYYY-MM-DD)
  - mealType: "breakfast" | "lunch" | "dinner" | "snacks"
  - foodItemId: string (reference, for re-logging convenience)
  - name: string            // snapshotted at log time
  - caloriesPerServing: number   // snapshotted
  - proteinPerServing: number    // snapshotted
  - carbsPerServing: number      // snapshotted
  - fatPerServing: number        // snapshotted
  - quantity: number         // number of servings
  - servingUnit: string      // snapshotted
  - loggedAt: timestamp

users/{userId}/weightEntries/{entryId}
  - date: string (YYYY-MM-DD)
  - value: number
  - unit: "kg" | "lb"
  - createdAt
```

**Why snapshot nutrition values in `logEntries`?** If a user edits a food item's calories later (e.g. corrects a mistake), past logged days should remain historically accurate and not silently change.

## 4. Screens / Pages

1. Login / Sign Up
2. Onboarding (goal setup) — first login only
3. Dashboard / Daily Log (home)
4. Log Food (full-page, reached via bottom-nav "+": search existing + create new, then pick meal + quantity)
5. Food Library (manage personal items)
6. Settings / Profile (includes Weight Tracking: log + history)

## Bottom navigation layout
- Nav bar occupies the bottom-fixed bar's left ~80%: Today / Library / Settings tabs
- Right ~20% is a distinct "Log Food" button (+ icon) that opens the Log Food flow (4)

## 5. Non-Functional Requirements

- Mobile-first responsive design (primary target: phone screen widths; should also work on tablet/desktop)
- Firestore security rules: users can only read/write documents under their own `users/{userId}` path
- Loading states for async Firestore reads/writes
- Empty states (e.g. "No food logged yet today", "Your food library is empty")
- Basic form validation (no negative calories/quantities, required fields)

## 6. Coding Standards & Component Hierarchy (Vue)

### 6.1 Project structure

```
src/
  assets/            # static assets, global CSS
  components/        # reusable, presentational components (dumb components)
    base/             # generic UI primitives (BaseButton, BaseInput, BaseModal, BaseCard)
    food/             # feature-specific reusable pieces (FoodListItem, MacroBar)
    weight/
  views/             # route-level "page" components (Dashboard.vue, FoodLibrary.vue, Settings.vue)
  layouts/           # shared page scaffolding (e.g. AppLayout with nav/header)
  composables/       # reusable composition-API logic (useAuth, useDailyLog, useFoodLibrary)
  stores/            # Pinia stores (auth, foodLibrary, dailyLog, weight)
  services/          # Firebase/Firestore access (firestore.js, auth.js) — no UI logic
  router/            # vue-router config
  utils/             # pure helper functions (date formatting, macro math)
```

### 6.2 Component conventions

- **One component, one responsibility.** If a piece of markup/logic is used in more than one place — or is likely to be — extract it into `components/base/` (generic) or a feature folder (domain-specific).
- **Naming:** multi-word PascalCase filenames (`FoodListItem.vue`, not `fooditem.vue`); base/primitive components prefixed `Base` (`BaseButton.vue`).
- **Script setup syntax:** use `<script setup>` with the Composition API for all new components — do not mix in Options API.
- **Props & emits:** always declare with `defineProps` / `defineEmits` and TypeScript-style or runtime validation (type + required/default). Never mutate a prop directly — emit an event or use `v-model` with a local computed.
- **Single-file component order:** `<script setup>` → `<template>` → `<style scoped>`. Keep `<style>` scoped unless intentionally global (and document why).
- **Presentational vs. container split:** `views/` components fetch data (via composables/stores) and pass it down; `components/` stay prop-in/event-out and avoid direct Firestore/store access where reasonably possible.
- **Composables over mixins:** shared stateful logic (e.g. `useDailyLog`, `useAuth`) goes in `composables/`, never Options-API mixins.
- **Keep templates small:** if a `<template>` needs nested `v-if`/`v-for` beyond ~2 levels, extract a child component.

### 6.3 State management

- Use **Pinia** for cross-component state (auth user, daily log, food library, goals). Components should not duplicate server state locally — read from the store.
- Keep Firestore read/write calls inside `services/` or store actions, not inside components.

### 6.4 Styling

- Mobile-first: write base styles for small screens, add `min-width` media queries for larger breakpoints (never the reverse).
- Shared design tokens (colors, spacing, font sizes) defined once (CSS variables in `assets/`), referenced everywhere — no hardcoded hex values scattered across components.

### 6.5 General best practices

- Favor small, pure utility functions in `utils/` for anything testable in isolation (date math, macro calculations).
- No business logic in `App.vue` — it should only compose the layout/router view.
- Run `npm run format` before committing.
- Add a short comment only when the *why* isn't obvious from the code (per repo-wide convention) — do not write boilerplate doc comments on every component.

## 7. Open Questions

1. **Macro goal input:** should users set macro goals in grams, or as percentages of total calories (auto-converted to grams)?
2. **Primary dashboard metric:** show "calories remaining" (goal − consumed) as the headline number, or "calories consumed"?
3. **Weight trend chart:** is a simple list enough for v1, or do you want a visual trend chart (would need a charting library)?
5. **Branding:** any app name, color scheme, or logo preferences?
6. **UI component library:** plain custom CSS, or a library like Tailwind/Material UI for faster styling?
