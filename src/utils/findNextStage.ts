import { stagesAction } from '../store/stage-sclice';
import type { AppDispatch } from '../store/store';
import { lovFetchRequest } from './fetchLov';
import { STAGES } from '../assets/lang/en/json/constants.json';
import type { KeyWithAnyModel } from '../model/common-model';

/**
 * Loads LOV data for the next stage and advances stage state.
 * Contact stage is handled separately and does not auto-advance here.
 */
export const moveToNextStage = async (
  nextStage: string,
  currentStages: string,
  formsSelector: Record<string, KeyWithAnyModel[] | null>,
  dispatch: AppDispatch
) => {
  if (nextStage) {
    await dispatch(lovFetchRequest(formsSelector[nextStage], nextStage));
    if (currentStages !== STAGES.CONTACT) {
      dispatch(stagesAction.setCurrentStage(nextStage));
    }
  }
};
