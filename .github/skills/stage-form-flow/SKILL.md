---
name: stage-form-flow
description: >-
  Use this skill when working on form stages, field rendering, stage rules,
  labels, or stage-to-stage navigation in sme-casa-source.
---

# Stage & Form Flow

The app renders one stage at a time from backend form metadata and local config.

## How a Stage Renders

1. **Bootstrap (`src/modules/module-route.tsx`)**:
   - On mount, calls `fetchApiData(dispatch, { name: 'forms', ... })`.
   - `getFormConfig` (`src/utils/formconfig.ts`) groups form items by `page`, sorts by `seqNo`, and saves them in `state.stages.forms`.
   - `stagesAction.setPages(data.stages)` stores the ordered stage list (`pages`).

2. **Build Stage Fields (`src/modules/landing-page.tsx`)**:
   - Reads `forms[currentStage]` and calls `stageFields` (`src/utils/stageFIelds.ts`).
   - `stageFields` merges field metadata from `src/assets/lang/en/json/form-set.ts`, groups fields by `field_set_name`, and runs the matching rule file (`src/modules/rules/rules_<stage>.ts`).
   - Rule files use `rulesUtils` (`src/modules/rules/rules.utils.ts`) to hide, show, or mark fields editable/non-editable.

3. **Render Components (`src/components/fields/fields.tsx` & `src/components/renderer/renderer.tsx`)**:
   - `Fields` loops over fieldsets and calls `renderComponent`.
   - `renderer.tsx` maps `currentSection.componentType` (e.g., `Text`, `Selection`, `RadioWithLabel`, `GstAddress`, `Upload`) to its React component.

4. **Submit & Next Stage**:
   - `Fields` builds the API payload with `generatePayload` (`src/utils/generatePayload.ts`) and calls `submitApiHandler` / `fetchApiData`.
   - `nextStageFun` (`src/utils/nextStage.ts`) picks the next page in `pages` (skipping `GST_INFORMATION` if `hasGstLocations(entityType)` is false).
   - `moveToNextStage` (`src/utils/findNextStage.ts`) loads LOVs (`lovFetchRequest`) for the next stage and updates `currentStage`.
