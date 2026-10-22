---
name: test-runner
description: Run the project's unit test suite (Vitest) for StockyApp
---

Run the unit tests for the StockyApp project (Vue 3 + Vite, tested with Vitest).

## Steps

1. From the repository root, change into `Stocky/StockyApp/`.
2. Run `npm run test` (equivalent to `vitest run`) to execute the full suite once.
3. Report pass/fail results and any failing test names/files back to the user.

## Useful variants

- Run a single test file: `npx vitest run src/utils/__tests__/macros.test.js`
- Run a single test by name: `npx vitest run -t "clamps above 100%"`
- Watch mode during development: `npm run test:watch`

## Notes

- Tests live beside the code they cover, under `__tests__/` directories (e.g. `src/utils/__tests__/`, `src/stores/__tests__/`).
- Firestore calls are mocked via `vi.mock` in store tests — no real Firebase network calls occur.
- No lint script is configured yet.
