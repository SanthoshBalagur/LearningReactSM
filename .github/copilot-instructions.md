# SME CASA Source — Copilot Instructions

React 19 + TypeScript + Vite multi-stage SME CASA onboarding app using Redux Toolkit and `sc-nitro-ui-web`.

## Commands

- `yarn start` — Start dev server (`vite --mode <env>`, e.g. `sit` or `dev`)
- `yarn build` — Type-check and build (`tsc -b && vite build --mode <env>`)
- `yarn lint` — Run ESLint
- `yarn test:run` — Run Vitest unit tests

## Architecture

- **Entry & Layout**: `src/App.tsx` (idle timer, token refresh) → `src/routes/index.tsx` → `src/modules/module-route.tsx` (fetches `forms`, renders `PageLayout`, `FormLayout`, `Loader`, `JourneyModel`, `Header`, `LandingPage`).
- **Stage & Form Engine**:
  - `getFormConfig` (`src/utils/formconfig.ts`) groups `forms` by `page` and sorts by `seqNo`.
  - `LandingPage` (`src/modules/landing-page.tsx`) passes `forms[currentStage]` to `stageFields` (`src/utils/stageFIelds.ts`), which merges labels from `src/assets/lang/en/json/form-set.ts` and runs `src/modules/rules/rules_<stage>.ts` + `rulesUtils`.
  - `Fields` (`src/components/fields/fields.tsx`) renders fieldsets via `renderComponent` (`src/components/renderer/renderer.tsx`).
  - Navigation uses `nextStageFun` (`src/utils/nextStage.ts`) and `moveToNextStage` (`src/utils/findNextStage.ts`).
- **Redux Store (`src/store/store.ts`)**: `stages` (`stage-sclice.ts`), `lov` (`lov-slice.ts`), `files` (`file-slice.ts`), `token` (`auth-slice.ts`).
- **API & Stubs**: `fetchApiData` (`src/utils/api.ts`) → `submitApiHandler` (`src/services/submit-service.ts`) using `config/environments/.env.<mode>` (`VITE_*`), `src/stub/*.json` mocks, and `handleSubmitError` (`src/services/submit-error-handler.ts`).

## Project Rules & Gotchas

- **Pages are stages, not routes**: To add a page, register it in `constants.json`, `header-title.ts`, `form-set.ts`, `rules_<stage>.ts`, and `stageFIelds.ts` instead of `src/routes/index.tsx`.
- **Env files**: Only `config/environments/.env.<mode>` (e.g. `.env.sit`, `.env.dev`) is loaded by Vite (`vite.config.ts`). Always run with `--mode <env>` matching your target environment.
- **Stage-scoped state**: Always read field values from `stages.applicants[currentStage][fieldName]` first before falling back to top-level `applicants` or `company`.
- **Stage remounting**: Keep `<Fields key={`${journeyResetCount}-${currentStages}`} ... />` in `src/modules/landing-page.tsx` so per-stage form state resets cleanly on navigation.
