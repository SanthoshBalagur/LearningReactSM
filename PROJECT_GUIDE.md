# SME CASA Source — Project & Code Guide

A simple guide to how `sme-casa-source` is structured and how the code works.

---

## 1. Tech Stack & Commands

- **Framework**: React 19, TypeScript, Vite (`vite.config.ts`)
- **State**: Redux Toolkit (`@reduxjs/toolkit`, `react-redux`)
- **UI**: `sc-nitro-ui-web`, `sc-nitro-icons`, SCSS
- **Routing**: `react-router-dom`
- **Testing**: Vitest (`vitest`, `@testing-library/react`)

### Common Scripts (`package.json`)

| Command | Purpose |
| :--- | :--- |
| `yarn start` | Start local dev server (`vite --mode sit`) |
| `yarn build` | Type-check and build (`tsc -b && vite build --mode sit`) |
| `yarn lint` | Run ESLint |
| `yarn test:run` | Run Vitest unit tests once |

---

## 2. Folder Structure

- `src/App.tsx` — Root component: idle timeout (`react-activity-detector`), token refresh (`scheduleTokenRefresh`), and browser back/close confirmation.
- `src/routes/index.tsx` — Sends all routes (`/*`, `/404`) to `ModuleRoute`.
- `src/modules/` — Page shell (`module-route.tsx`), active stage wrapper (`landing-page.tsx`), and stage rules (`rules/rules_*.ts`).
- `src/components/` — Form container (`fields/fields.tsx`), dynamic component mapper (`renderer/renderer.tsx`), and UI field components (`text`, `selection`, `radio-with-label`, `gst-address`, `upload`, `model`, etc.).
- `src/store/` — Redux store and slices:
  - `stages` (`stage-sclice.ts`) — `currentStage`, `pages`, `forms`, `stages`, `userInput`, `mandatoryFields`, `loaderStatus`, `journeyError`, `appRefNo`.
  - `lov` (`lov-slice.ts`) — List-of-values (dropdown options) per stage.
  - `files` (`file-slice.ts`) — Uploaded document state.
  - `token` (`auth-slice.ts`) — Access and refresh tokens.
- `src/services/` — API layer (`submit-service.ts`, `gst-service.ts`, `file-upload-service.ts`, `authguard-service.ts`) and error handling (`submit-error-handler.ts`).
- `src/utils/` — Form config grouping, stage field builder, payload builders, validation, and stage navigation.
- `src/assets/lang/en/json/` — Constants (`constants.json`), labels (`labelName.json`), and field metadata (`form-set.ts`).
- `src/stub/` — Local JSON mock responses (`forms.json`, `generate.json`, `verify.json`, `search.json`, `list.json`, `sole.json`, `submit.json`).
- `config/.env.sit` — SIT environment variables (`VITE_BASE_URL`, endpoint paths, timeouts).

---

## 3. How the App Works (Step-by-Step)

```mermaid
flowchart LR
  A["App.tsx (Auth & Idle Timer)"] --> B["ModuleRoute (Fetch forms)"]
  B --> C["getFormConfig (Group by page)"]
  C --> D["LandingPage (Current stage)"]
  D --> E["stageFields + rules_*.ts"]
  E --> F["Fields + renderer.tsx"]
  F --> G["fetchApiData / submitApiHandler"]
  G --> H["nextStageFun + moveToNextStage"]
  H --> D
```

### Step 1: Bootstrap (`src/modules/module-route.tsx`)
- On mount, `ModuleRoute` calls `fetchApiData(dispatch, { name: 'forms', ... })`.
- `getFormConfig` (`src/utils/formconfig.ts`) groups the returned `forms` array by `page`, sorts each page by `seqNo`, and saves it to `state.stages.forms`.
- `stagesAction.setPages(data.stages)` stores the ordered list of stage names in `state.stages.pages`.
- `ModuleRoute` shows `Loader` while loading, `JourneyModel` on a `HARD_STOP` error, or `Header` + `LandingPage` when ready.

### Step 2: Build Stage Fields (`src/modules/landing-page.tsx`)
- `LandingPage` reads `forms[currentStage]` from Redux and passes it to `stageFields` (`src/utils/stageFIelds.ts`).
- `stageFields` merges labels/metadata from `src/assets/lang/en/json/form-set.ts`, groups fields by `field_set_name`, and calls the matching stage rule file (`src/modules/rules/rules_<stage>.ts`).
- Each rule file uses `rulesUtils` (`src/modules/rules/rules.utils.ts`) to show, hide, or set editability on fields.

### Step 3: Render Fields (`src/components/fields/fields.tsx` & `src/components/renderer/renderer.tsx`)
- `Fields` renders each fieldset and calls `renderComponent` (`renderer.tsx`).
- `renderer.tsx` looks up `currentSection.componentType` in `keysToComponentMap` and renders the matching React component (e.g., `Text`, `Selection`, `RadioWithLabel`, `GstAddress`, `Upload`).

### Step 4: Submit & Move to Next Stage
- On submit, `Fields` builds the request payload (`src/utils/generatePayload.ts`) and calls `fetchApiData` (`src/utils/api.ts`) / `submitApiHandler` (`src/services/submit-service.ts`).
- `submitApiHandler` builds the URL from `VITE_*` environment variables and `appRefNo`, attaches Bearer/refresh tokens, and sends the request.
- `nextStageFun` (`src/utils/nextStage.ts`) finds the next stage in `pages` (skipping `GST_INFORMATION` when `hasGstLocations(entityType)` is false).
- `moveToNextStage` (`src/utils/findNextStage.ts`) fetches LOV data (`lovFetchRequest`) for the next stage and updates `currentStage`.

### Step 5: Error Handling (`src/services/submit-error-handler.ts`)
- `handleSubmitError` sets `setClmFailure(true)` if the `DIRECTOR` stage fails.
- For other stages, it dispatches `updateJouneryStatus` with `HARD_STOP`, which opens `JourneyModel` (`src/components/model/journey-model.tsx`).
