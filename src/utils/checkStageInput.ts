import type { KeyWithAnyModel } from '../model/common-model';
import { getUrl } from './common';

export const checkStageInput = (currentStages: string) => {
  const updatedStageStore = getUrl.getStages();
  return updatedStageStore?.updatedStageInputs.find(
    (ref: KeyWithAnyModel) => ref && ref.stageId === currentStages
  );
};
