---
name: test-writer
description: Write unit tests for StockyApp code using Vitest
---

Write unit tests for the StockyApp project (Vue 3 + Vite, tested with Vitest and @vue/test-utils).

## Conventions

- Test files live beside the code they cover, under a `__tests__/` directory next to the source file (e.g. `src/utils/macros.js` → `src/utils/__tests__/macros.test.js`).
- Use Vitest's `describe`/`it`/`expect` API.
- Mock Firestore/Auth calls via `vi.mock` on the relevant `src/services/*` module — tests must never hit real Firebase. Follow the existing mocking patterns in `src/stores/__tests__/dailyLog.test.js` or `foodLibrary.test.js`.
- For Pinia store tests, create a fresh Pinia instance per test (e.g. in `beforeEach`) and fake auth by setting `useAuthStore().user` directly rather than calling `login`/`register`.
- For pure utility functions (`date.js`, `units.js`, `macros.js`, `calorieCalculator.js`), test inputs/outputs directly with no mocking needed.
- No component or router tests exist yet; if asked to add one, use `@vue/test-utils`'s `mount`, follow the Composition API / `<script setup>` conventions in `Stocky/CLAUDE.md`, and place it under `src/components/**/__tests__/` or `src/views/**/__tests__/`.

## Steps

1. Read the source file(s) to be tested and any existing sibling tests for style reference.
2. Write/extend the `*.test.js` file under the matching `__tests__/` directory.
3. Cover the normal case, edge cases (boundaries, empty/null inputs), and error paths.
4. Run the new tests with the `test-runner` skill (or `npx vitest run <path>` from `Stocky/StockyApp/`) and confirm they pass.
