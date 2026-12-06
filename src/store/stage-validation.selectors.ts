import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from './store';
import type { KeyWithAnyModel } from '../model/common-model';
import { STAGES } from '../assets/lang/en/json/constants.json';
import { FIELD_NAME } from '../assets/lang/en/json/fieldName.json';
import { hasGstLocations } from '../constants/business';
import { validateStage, type StageValidationContext } from '../utils/stage-validation';

export const selectStageValidationContext = createSelector(
  [(state: RootState) => state.stages, (state: RootState) => state.lov?.gstAddressFormActive === true],
  (stageState, draftActive): StageValidationContext => {
    const { currentStage = STAGES.INITIAL_STAGE, userInput, stages, forms, updatedStageInputs } = stageState ?? {};
    const currentInput = userInput?.applicants;
    const businessInput = stages?.applicants?.[STAGES.IDENTIFY_BUSINESS];
    const gstLocationField = forms?.[STAGES.IDENTIFY_BUSINESS]?.find(
      (field: KeyWithAnyModel) => field.fieldName === FIELD_NAME.GST_LOCATIONS
    );
    const savedSelection = updatedStageInputs?.find(
      (input: KeyWithAnyModel) => input.stageId === STAGES.IDENTIFY_BUSINESS
    )?.applicants?.[FIELD_NAME.GST_LOCATIONS];
    const currentSelection = currentInput?.[FIELD_NAME.GST_LOCATIONS];
    const savedInput = stages?.applicants?.[STAGES.GST_INFORMATION];
    return {
      currentStage,
      requiresGstLocation: hasGstLocations(businessInput?.[FIELD_NAME.ENTITY_TYPE]) &&
      gstLocationField?.mandatory === 'Y' && gstLocationField.defaultVisibility !== 'N',
      gstLocationSelection: currentSelection ?? savedSelection ?? businessInput?.[FIELD_NAME.GST_LOCATIONS],
      hasSavedGstLocations: Array.isArray(savedSelection) && savedSelection.length > 0 && currentSelection === undefined,
      isGstDraftOpen: currentStage === STAGES.GST_INFORMATION && draftActive,
      gstAddress: currentInput?.gstAddress ?? savedInput?.gstAddress,
      mailingChoice: currentInput?.mailingAddress ?? savedInput?.mailingAddress,
      mailingValues: currentInput?.mailingAddressValues ?? savedInput?.mailingAddressValues,
    };
  }
);

export const selectCurrentStageValidation = createSelector([selectStageValidationContext], validateStage);