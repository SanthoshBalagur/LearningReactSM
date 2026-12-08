---
name: api-and-services
description: >-
  Use this skill when working on API requests, stage endpoints, environment
  variables, stub responses, or error handling in sme-casa-source.
---

# API, Stubs & Error Handling

## Request Flow

1. **Wrapper (`src/utils/api.ts`)**:
   - `fetchApiData(dispatch, payload)` calls `submitApiHandler`.
   - Updates Redux for `OTP_REQUEST` (`updateAppDetails`) and `SEARCH` (`updateEntityDetails`).
   - For standard stages, computes `nextStage` via `nextStageFun` and calls `moveToNextStage`.

2. **Endpoint Builder (`src/services/submit-service.ts`)**:
   - `submitApiHandler` reads `appRefNo` from `state.stages` and tokens from `state.token`.
   - Builds the URL from `config/environments/.env.<mode>` (`VITE_BASE_URL` + stage path env vars).
   - Attaches `Authorization: Bearer <accessToken>` and refresh token headers.
   - Uses `POST` by default; `GET` for `GST_GET_LIST`, `DIRECTOR`, and `DOCUMENT_UPLOAD`.

3. **Local Stubs (`src/stub/`)**:
   - `submit-service.ts` imports JSON stubs (`forms.json`, `generate.json`, `verify.json`, `search.json`, `list.json`, `sole.json`, `submit.json`) for mocked responses.

4. **Error Handling (`src/services/submit-error-handler.ts`)**:
   - `handleSubmitError` sets `setClmFailure(true)` when `DIRECTOR` fails.
   - For other stages, it dispatches `stagesAction.updateJouneryStatus` with `HARD_STOP`, which displays `JourneyModel` (`src/components/model/journey-model.tsx`).
