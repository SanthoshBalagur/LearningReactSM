import type { AppDispatch } from '../store/store';
import type { KeyWithAnyModel } from '../model/common-model';
import { STAGES, JOURNEY_MODEL } from '../assets/lang/en/json/constants.json';
import { stagesAction } from '../store/stage-sclice';

export interface ApiErrorItem {
  id?: string;
  status?: string;
  code?: string;
  desc?: string;
  title?: string;
}

export class ApiError extends Error {
  status: number;
  errors: ApiErrorItem[];

  constructor(status: number, errors: ApiErrorItem[]) {
    super(errors[0]?.desc || `API request failed with status ${status}`);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

/*
 * Handles failures from submitApiHandler.
 * Returns stub data for review code, flags CLM failure for director,
 * otherwise resolves the journey status from the API error code.
 */
export function handleSubmitError(
  dispatch: AppDispatch,
  res: unknown,
  payload?: { name: string; payload: unknown }
): Promise<KeyWithAnyModel> | KeyWithAnyModel {
  if (payload?.name === STAGES.DIRECTOR) {
    dispatch(stagesAction.setClmFailure(true));
  } else {
    /* Resolve the journey status from the API error code (e.g. 500 / EX01). */
    const apiError = res instanceof ApiError ? res : undefined;
    const errorCode = apiError?.errors[0]?.code;
    const handler = {
      errorCode: errorCode || JOURNEY_MODEL.HARD_STOP,
      errorType: JOURNEY_MODEL.HARD_STOP,
    };

    dispatch(stagesAction.updateJouneryStatus(handler));
  }

  return new Promise<KeyWithAnyModel>(() => { });
}
