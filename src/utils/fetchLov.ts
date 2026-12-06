import { lovAction } from '../store/lov-slice';
import type { AppDispatch } from '../store/store';
import type { KeyWithAnyModel } from '../model/common-model';
import { getContentByLanguage } from './fetchContentByLanguage';
import { store } from '../store/store';
import { getUrl } from './common';
import { FIELD_NAME } from '../assets/lang/en/json/fieldName.json';
import lovStub from '../stub/lov.json';
import { stagesAction } from '../store/stage-sclice';
import { JOURNEY_MODEL, HTTP_HEADERS } from '../assets/lang/en/json/constants.json';

type LovPayload = {
  country: string;
  logicalFieldNames: string | string[];
  nestedFieldName: string;
};

type LovApiResponse = Record<string, unknown>;

export const getLov = async (
  logicalFieldNames: string | string[],
  dispatch?: AppDispatch
): Promise<LovApiResponse | undefined> => {
  const stageTokenDetails = getUrl.getStages();
  const payload: LovPayload = {
    country: 'IN',
    logicalFieldNames,
    nestedFieldName: '',
  };
  const token = store.getState().token;

  const requestHeader: RequestInit = {
    headers: {
      ...HTTP_HEADERS.JSON_REQUEST_HEADER,
      [HTTP_HEADERS.AUTHORIZATION]: `${HTTP_HEADERS.BEARER_SCHEME} ${token?.accessToken}`,
      [HTTP_HEADERS.REFRESH_TOKEN]: token?.refreshToken,
    },
    method: HTTP_HEADERS.POST,
  };
  requestHeader.body = JSON.stringify(payload);

  const url = `${import.meta.env.VITE_BASE_URL + import.meta.env.VITE_APPLICATION + import.meta.env.VITE_FORWARD_SLASH + stageTokenDetails?.appRefNo + import.meta.env.VITE_LOV}`;
  try {
    const response = await fetch(url, requestHeader);

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }
    const responseData = (await response.json()) as LovApiResponse;
    if (dispatch) {
      dispatch(
        lovAction.setLov({
          label: logicalFieldNames,
          value: responseData,
        })
      );
    }
    return responseData;
  } catch {
    if (import.meta.env.VITE_ENVIRONMENT !== 'dev') {
      dispatch?.(
        stagesAction.updateJouneryStatus({
          errorCode: JOURNEY_MODEL.HARD_STOP,
          errorType: JOURNEY_MODEL.HARD_STOP,
        })
      );
    } else {
      if (dispatch) {
        dispatch(
          lovAction.setLov({
            label: logicalFieldNames,
            value: lovStub,
          })
        );
      }
      return lovStub;
    }
  }
};

export const lovFetchRequest = (forms: KeyWithAnyModel[] | null, page: string) => {
  const labelJson = getContentByLanguage('formSet');
  return (dispatch: AppDispatch): Promise<LovApiResponse | undefined> | undefined => {
    const pageFormSet = labelJson?.[0]?.[page];
    if (!forms || !pageFormSet) {
      return;
    }

    const stageDetails = getUrl.getLovList();
    const existingLov = (stageDetails?.lov ?? {}) as Record<string, unknown>;
    const lovFieldNames = new Set<string>();

    for (const item of forms) {
      const fieldName = typeof item.fieldName === 'string' ? item.fieldName : '';

      const lovFieldName = pageFormSet[fieldName]?.lov_field_name;
      if (lovFieldName && !existingLov[lovFieldName]) {
        if (lovFieldName === FIELD_NAME.PARTNER_NAME) {
          if (!existingLov[FIELD_NAME.APPLICANT_TYPE]) lovFieldNames.add(FIELD_NAME.APPLICANT_TYPE);
          if (!existingLov[FIELD_NAME.NATIONALITY]) lovFieldNames.add(FIELD_NAME.NATIONALITY);
          if (!existingLov[FIELD_NAME.COUNTRY_OF_RESIDENCE])
            lovFieldNames.add(FIELD_NAME.COUNTRY_OF_RESIDENCE);
        } else {
          lovFieldNames.add(lovFieldName);
        }
      }
    }

    if (lovFieldNames.size > 0) {
      return getLov([...lovFieldNames], dispatch);
    }
  };
};
