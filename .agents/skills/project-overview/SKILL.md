---
name: project-overview
description: >-
  Use this skill to understand the overall structure, tech stack, Redux store,
  and npm/yarn scripts of the sme-casa-source project.
---

# SME CASA Project Overview

This is a React 19 + TypeScript + Vite multi-stage SME CASA onboarding app using Redux Toolkit and `sc-nitro-ui-web`.

## Key Commands

- `yarn start` — Run dev server (`vite --mode <env>`)
- `yarn build` — Type-check and build (`tsc -b && vite build --mode <env>`)
- `yarn lint` — Run ESLint (`eslint .`)
- `yarn test:run` — Run Vitest unit tests once

## Folder Map

- `src/App.tsx` — Root shell: idle timeout (`react-activity-detector`), token refresh (`scheduleTokenRefresh`), and browser back/close confirmation.
- `src/routes/index.tsx` — Routes all paths to `ModuleRoute`.
- `src/modules/` — `module-route.tsx` (bootstraps forms & layout), `landing-page.tsx` (renders current stage), and `rules/` (stage-specific field visibility rules).
- `src/components/` — UI field components, `fields/fields.tsx` (form container & submit), and `renderer/renderer.tsx` (maps `componentType` to React component).
- `src/store/` — Redux Toolkit slices:
  - `stages` (`stage-sclice.ts`) — current stage, pages list, form config, user inputs, loader & error state.
  - `lov` (`lov-slice.ts`) — dropdown / list-of-values data per stage.
  - `files` (`file-slice.ts`) — uploaded document state.
  - `token` (`auth-slice.ts`) — access/refresh tokens.
- `src/services/` — API calls (`submit-service.ts`, `gst-service.ts`, `file-upload-service.ts`, `authguard-service.ts`) and error handling (`submit-error-handler.ts`).
- `src/utils/` — Form grouping, payload builders, stage navigation, and validation helpers.
- `src/assets/lang/en/json/` — Constants (`constants.json`), labels (`labelName.json`), and field metadata (`form-set.ts`).
- `src/stub/` — Local JSON mock responses for development/testing.
