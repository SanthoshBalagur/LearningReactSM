import { STAGES } from '../assets/lang/en/json/constants.json';
import { FIELD_NAME } from '../assets/lang/en/json/fieldName.json';

export interface StageValidationContext {
  currentStage: string;
  requiresGstLocation: boolean;
  gstLocationSelection: unknown;
  hasSavedGstLocations: boolean;
  isGstDraftOpen: boolean;
  gstAddress: unknown;
  mailingChoice: unknown;
  mailingValues: unknown;
}

export interface StageValidationResult {
  isComplete: boolean;
  blockingErrors: Record<string, string>;
  disableWhenBaseInvalid: boolean;
}

const validateIdentifyBusinessStage = (context: StageValidationContext): StageValidationResult => {
  const hasSelection = typeof context.gstLocationSelection === 'string' &&
    Boolean(context.gstLocationSelection.trim()) || context.hasSavedGstLocations;
  const isMissing = context.requiresGstLocation && !hasSelection;
  return {
    isComplete: !isMissing,
    blockingErrors: isMissing ? { [FIELD_NAME.GST_LOCATIONS]: '' } : {},
    disableWhenBaseInvalid: false,
  };
};

const validateGstInformationStage = (context: StageValidationContext): StageValidationResult => ({
  isComplete: !context.isGstDraftOpen && !(context.mailingChoice === 'N' && !context.mailingValues),
  blockingErrors: context.isGstDraftOpen ? { gstAddressBtn: '' } : {},
  disableWhenBaseInvalid: !context.isGstDraftOpen && Boolean(context.gstAddress || context.mailingChoice) &&
    context.mailingChoice !== 'N',
});

export const validateStage = (context: StageValidationContext): StageValidationResult => {
  switch (context.currentStage) {
    case STAGES.IDENTIFY_BUSINESS:
      return validateIdentifyBusinessStage(context);
    case STAGES.GST_INFORMATION:
      return validateGstInformationStage(context);
    default:
      return { isComplete: true, blockingErrors: {}, disableWhenBaseInvalid: false };
  }
};

export const composeStageNavigationValidation = (validation: StageValidationResult, baseIsValid: boolean) => {
  const isValid = baseIsValid && validation.isComplete;
  return {
    isValid,
    blockSubmit: Object.keys(validation.blockingErrors).length > 0,
    disableContinue: validation.disableWhenBaseInvalid && !isValid,
  };
};