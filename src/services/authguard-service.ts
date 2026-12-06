import { store, type AppDispatch } from '../store/store';
import { authAction } from '../store/auth-slice';
import { stagesAction } from '../store/stage-sclice';
import { fetchRefreshToken, type RefreshTokenResponse } from '../utils/sessionActivity';
import { getUrl } from '../utils/common';
import { JOURNEY_MODEL, SESSION_AUTH_DETAILS, STAGES } from '../assets/lang/en/json/constants.json';

export const refreshToken = async (dispatch: AppDispatch) => {
  const authData = store.getState().token;
  const appRefNo = getUrl.getStages()?.appRefNo;
  let result: RefreshTokenResponse | undefined;
  if (!appRefNo || !authData?.accessToken || !authData.refreshToken) return;
  if (authData.tokenExpired) {
    result = await fetchRefreshToken({
      appRefNo,
      token: {
        accessToken: `${authData.accessToken}`,
        refreshToken: authData.refreshToken,
      },
    });
  }
  if (result && result.accessToken) {
    const { accessToken, refreshToken, refreshTime = null, expiresIn = null } = result;
    dispatch(
      authAction.updateToken({
        accessToken,
        refreshToken: refreshToken ?? null,
        refreshTime,
        expiresIn,
      })
    );
    dispatch(authAction.activityStatus(false));
    scheduleTokenRefresh(dispatch);
  } else {
    dispatch(stagesAction.setErrorCode(JOURNEY_MODEL.HARD_STOP));
  }
};

export const scheduleTokenRefresh = (dispatch: AppDispatch) => {
  const authData = store.getState().token;
  if (!authData) return;
  const expireIn = authData.expiresIn;
  const refreshTime = Number(authData.refreshTime);
  const expireInSeconds = Number(expireIn);
  const expireInMs = expireInSeconds * SESSION_AUTH_DETAILS.MILLISECONDS_PER_SECOND;

  const currentRefreshMs = refreshTime + expireInMs - SESSION_AUTH_DETAILS.TOKEN_REFRESH_BUFFER_MS;
  const currentUTC = Date.now();
  const delay = currentRefreshMs - currentUTC;
  const stageData = getUrl.getStages();
  const sessionHardStop = stageData?.journeyError?.errorCode;
  if (
    delay <= 0 &&
    sessionHardStop !== JOURNEY_MODEL.HARD_STOP &&
    sessionHardStop !== SESSION_AUTH_DETAILS.ERROR_CODES.VALERR03 &&
    sessionHardStop !== SESSION_AUTH_DETAILS.ERROR_CODES.EX01 &&
    stageData?.currentStage !== STAGES.THANK_YOU
  ) {
    dispatch(authAction.activityStatus(true));
    refreshToken(dispatch);
    return;
  } else {
    dispatch(authAction.activityStatus(false));
  }

  const timer = setTimeout(() => {
    dispatch(authAction.activityStatus(true));
    refreshToken(dispatch);
  }, delay);

  return () => {
    clearTimeout(timer);
  };
};
