# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository structure

- `StockyApp/` — the actual project: a Vue 3 + Vite single-page app, currently the unmodified `create-vue` scaffold (default `HelloWorld`/`TheWelcome` demo components, no app-specific logic yet).
- `Stocky/` — empty, reserved for future use.

All commands below are run from `StockyApp/`.

## Commands

```sh
npm install        # install dependencies
npm run dev         # start Vite dev server with HMR
npm run build       # production build to dist/
npm run preview     # preview the production build locally
npm run format      # format src/ with Prettier (--write)
```

There is no lint script and no test runner configured yet. If tests are added, update this section with the run-single-test command.

## Architecture notes

- Vue 3 using the `rc` (Vapor-capable) release line — `package.json` pins `vue` and all `@vue/*` subpackages to `rc` via `overrides`. Be mindful that APIs/behavior may differ from stable Vue 3 when consulting docs or adding dependencies.
- Vite config (`vite.config.js`) defines the `@` alias pointing to `src/`; use `@/...` imports instead of relative paths across directories.
- Entry point is `src/main.js` → mounts `src/App.vue`.
- No router or state management library is installed — routing/store additions are an open decision, not an existing convention to follow.
