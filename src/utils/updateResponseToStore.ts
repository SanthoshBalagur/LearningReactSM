import { STAGES } from '../assets/lang/en/json/constants.json';
import { stagesAction } from '../store/stage-sclice';
import type { AppDispatch } from '../store/store';
import type { KeyWithAnyModel } from '../model/common-model';

export const updateResponseToStore = (
  responseData: KeyWithAnyModel,
  currentStages: string,
  dispatch: AppDispatch
) => {
  if (currentStages === STAGES.CONTACT) {
    dispatch(stagesAction.updateAppRefNo(responseData));
  }
};
