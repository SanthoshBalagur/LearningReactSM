import { submitApiHandler } from '../services/submit-service';
import { stagesAction } from '../store/stage-sclice';
import type { AppDispatch } from '../store/store';
import { STAGES } from '../assets/lang/en/json/constants.json';
import { moveToNextStage } from './findNextStage';
import { nextStageFun } from './nextStage';
import { getUrl } from './common';

export const fetchApiData = async (
  dispatch: AppDispatch,
  payload?: { name: string; payload: unknown }
) => {
  const result = await submitApiHandler(dispatch, payload);
  if (!result) {
    return null;
  }

  if (payload?.name === STAGES.OTP_REQUEST) {
    dispatch(stagesAction.updateAppDetails(result));
  } else if (payload?.name === STAGES.SEARCH) {
    dispatch(stagesAction.updateEntityDetails(result));
  }

  if (
    payload?.name !== STAGES.FORMS &&
    payload?.name !== STAGES.SEARCH &&
    payload?.name !== STAGES.SEND_LINK &&
    payload?.name !== STAGES.SAVE &&
    payload?.name !== STAGES.DELETE &&
    payload?.name !== STAGES.REVIEW_CODE
  ) {
    const getStore = getUrl.getStages();
    if (!getStore) {
      return result;
    }
    const nextStage =
      getStore.flow === 'NEW' ? nextStageFun(getStore.currentStage) : getStore.currentStage;
    await moveToNextStage(nextStage, getStore.currentStage, getStore.forms, dispatch);
  }
  return result;
};
