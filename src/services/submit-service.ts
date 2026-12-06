import { store, type AppDispatch } from '../store/store';
import { authAction } from '../store/auth-slice';
import type { KeyWithAnyModel } from '../model/common-model';
import { STAGES, HTTP_HEADERS, SESSION_AUTH_DETAILS } from '../assets/lang/en/json/constants.json';
import { stagesAction } from '../store/stage-sclice';
import { getUrl } from '../utils/common';
import { fetchApplicantNo } from '../utils/fetchApplicantNo';
import { uuID } from '../utils/generateUUID';
import { ApiError, handleSubmitError } from './submit-error-handler';
import type { ApiErrorItem } from './submit-error-handler';
import formsStub from '../stub/forms.json';
import generateStub from '../stub/generate.json';
import verifyStub from '../stub/verify.json';
import searchStub from '../stub/search.json';
import listStub from '../stub/list.json';
import soleStub from '../stub/sole.json';
import submitStub from '../stub/submit.json';

const { CSL_ACCESS_TOKEN, CSL_REFRESH_TOKEN, EXPIRES_IN, REFRESH_TIME } = SESSION_AUTH_DETAILS;

export async function submitApiHandler(
  dispatch: AppDispatch,
  payload?: { name: string; payload: unknown }
): Promise<KeyWithAnyModel | null> {
  if (payload?.name === STAGES.VERIFY || payload?.name === STAGES.ACKNOWLEDGEMENT) {
    return { message: 'success' };
  }

  /*
   * Resolves base request context and shared environment values.
   * appRefNumber is used to build stage-specific API endpoints.
   */
  const storeInfo = getUrl.getStages();
  const appRefNumber = storeInfo?.appRefNo;
  let url = `${import.meta.env.VITE_BASE_URL}`;
  const application = import.meta.env.VITE_APPLICATION;
  const forms = import.meta.env.VITE_FORMS;
  const token = store.getState().token;

  const requestHeader: RequestInit = {
    headers: {
      ...HTTP_HEADERS.JSON_REQUEST_HEADER,
      [HTTP_HEADERS.AUTHORIZATION]: `${HTTP_HEADERS.BEARER_SCHEME} ${token?.accessToken}`,
      [HTTP_HEADERS.REFRESH_TOKEN]: token?.refreshToken,
    },
    method: HTTP_HEADERS.POST,
  };

  /*
   * Builds request URL and method according to stage/action type.
   * Some routes require GET while most submissions use POST.
   */
  if (payload?.name === STAGES.OTP_REQUEST) {
    url = url + `${import.meta.env.VITE_OTP + appRefNumber + import.meta.env.VITE_OTP_VERIFY}`;
  } else if (payload?.name === STAGES.CONTACT) {
    url =
      url + `${import.meta.env.VITE_OTP}` + uuID.generateUUID + `${import.meta.env.VITE_GENERATE}`;
  } else if (payload?.name === STAGES.ENTITY_SEARCH) {
    url = url + `${import.meta.env.VITE_COMPANY + appRefNumber + import.meta.env.VITE_SEARCH}`;
  } else if (payload?.name === STAGES.IDENTIFY_BUSINESS) {
    url = url + `${import.meta.env.VITE_COMPANY + appRefNumber + import.meta.env.VITE_SUBMIT}`;
  } else if (payload?.name === STAGES.GST_INFORMATION) {
    url = url + `${import.meta.env.VITE_GST + appRefNumber + import.meta.env.VITE_SUBMIT}`;
  } else if (payload?.name === STAGES.GST_GET_LIST) {
    url = url + `${import.meta.env.VITE_GST + appRefNumber + import.meta.env.VITE_LIST}`;
    requestHeader.method = 'GET';
  } else if (payload?.name === STAGES.GST_SAVE) {
    url = url + `${import.meta.env.VITE_GST + appRefNumber + import.meta.env.VITE_SAVE}`;
  } else if (payload?.name === STAGES.GST_DELETE) {
    url = url + `${import.meta.env.VITE_GST + appRefNumber + import.meta.env.VITE_DELETE}`;
  } else if (payload?.name === STAGES.PREFERENCE) {
    url =
      url +
      application +
      import.meta.env.VITE_FORWARD_SLASH +
      appRefNumber +
      `${import.meta.env.VITE_PREFERENCE}`;
  } else if (payload?.name === STAGES.IDENTIFY_APPLICANT) {
    url = url + `${import.meta.env.VITE_DIRECTOR + appRefNumber + import.meta.env.VITE_SUBMIT}`;
  } else if (payload?.name === STAGES.DIRECTOR) {
    url =
      url +
      `${import.meta.env.VITE_DIRECTOR + appRefNumber + import.meta.env.VITE_LIST + import.meta.env.VITE_ATTEMPT}=1`;
    requestHeader.method = 'GET';
  } else if (payload?.name === STAGES.BUSINESS) {
    url =
      url +
      application +
      import.meta.env.VITE_FORWARD_SLASH +
      appRefNumber +
      `${import.meta.env.VITE_BUSINESS}`;
  } else if (payload?.name === STAGES.TRANSACTION) {
    url =
      url +
      application +
      import.meta.env.VITE_FORWARD_SLASH +
      appRefNumber +
      `${import.meta.env.VITE_TRANSACTION}`;
  } else if (payload?.name === STAGES.SAVE) {
    url = url + `${import.meta.env.VITE_DIRECTOR}` + appRefNumber + `${import.meta.env.VITE_SAVE}`;
  } else if (payload?.name === STAGES.SEND_LINK) {
    url =
      url + `${import.meta.env.VITE_DIRECTOR}` + appRefNumber + `${import.meta.env.VITE_SEND_LINK}`;
  } else if (payload?.name === STAGES.DELETE) {
    url =
      url + `${import.meta.env.VITE_DIRECTOR}` + appRefNumber + `${import.meta.env.VITE_DELETE}`;
  } else if (payload?.name === STAGES.TAX) {
    url =
      url +
      application +
      import.meta.env.VITE_FORWARD_SLASH +
      appRefNumber +
      `${import.meta.env.VITE_TAX}`;
  } else if (payload?.name === STAGES.DOCUMENT_UPLOAD) {
    url =
      url + `${import.meta.env.VITE_DOCUMENT}` + appRefNumber + `${import.meta.env.VITE_CONTINUE}`;
    requestHeader.method = 'GET';
  } else if (payload?.name === STAGES.CONFIRM) {
    url =
      url +
      application +
      import.meta.env.VITE_FORWARD_SLASH +
      appRefNumber +
      `${import.meta.env.VITE_SUBMIT}`;
    payload.payload = {
      applicantNo: fetchApplicantNo(),
      dynamicTnc: 'T0308,T0400',
    };
  } else if (payload?.name === STAGES.MANDATE) {
    url =
      url +
      application +
      import.meta.env.VITE_FORWARD_SLASH +
      appRefNumber +
      `${import.meta.env.VITE_MANDATE}`;
  } else if (payload?.name === STAGES.REVIEW) {
    url =
      url +
      application +
      import.meta.env.VITE_FORWARD_SLASH +
      appRefNumber +
      `${import.meta.env.VITE_REVIEW}`;
    payload.payload = {
      concur: 'Y',
      applicantNo: fetchApplicantNo(),
    };
  } else if (payload?.name === STAGES.REVIEW_CODE) {
    url =
      url +
      application +
      import.meta.env.VITE_FORWARD_SLASH +
      appRefNumber +
      `${import.meta.env.VITE_VERIFY}`;
  } else if (payload?.name === STAGES.FORMS) {
    url = url + application + forms;
    requestHeader.method = 'GET';
  }

  /*
   * Adds request body for submit endpoints.
   * Forms , director list and document upload endpoints do not send body payload.
   */
  if (
    payload?.name !== STAGES.FORMS &&
    payload?.name !== STAGES.GST_GET_LIST &&
    payload?.name !== STAGES.DIRECTOR &&
    payload?.name !== STAGES.DOCUMENT_UPLOAD
  ) {
    requestHeader.body = JSON.stringify(payload?.payload);
  }

  /*
   * Executes API request and validates HTTP response.
   * Throws for non-2xx responses to be handled upstream.
   */
  try {
    const response = await fetch(url, requestHeader);

    if (!response.ok) {
      let errors: ApiErrorItem[] = [];
      try {
        const errorBody = await response.json();
        errors = Array.isArray(errorBody?.errors) ? errorBody.errors : [];
      } catch {
        // Response body is empty or not JSON
      }
      throw new ApiError(response.status, errors);
    }
    if (payload?.name === STAGES.CONTACT) {
      const accessToken = response.headers.get(CSL_ACCESS_TOKEN);
      if (accessToken) {
        dispatch(
          authAction.setTokens({
            accessToken,
            refreshToken: response.headers.get(CSL_REFRESH_TOKEN),
            expiresIn: response.headers.get(EXPIRES_IN),
            refreshTime: response.headers.get(REFRESH_TIME),
          })
        );
      }
    }
    const responseData = await response.json();

    /*
     * Persists generated application reference after contact stage.
     * Needed for subsequent stage submissions.
     */
    if (payload?.name === STAGES.CONTACT) {
      dispatch(stagesAction.updateAppRefNo(responseData));
    } else if (payload?.name === STAGES.ENTITY_SEARCH) {
      dispatch(stagesAction.updateEntityDetails(responseData));
    }

    return responseData;
  } catch (res) {
    if (import.meta.env.VITE_ENVIRONMENT !== 'dev') {
      return handleSubmitError(dispatch, res, payload);
    } else {
      let responseData:
        | typeof formsStub
        | typeof generateStub
        | typeof verifyStub
        | typeof searchStub
        | typeof listStub
        | typeof soleStub
        | typeof submitStub = formsStub;
      if (payload?.name === STAGES.CONTACT) {
        responseData = generateStub;
      } else if (payload?.name === STAGES.OTP_REQUEST) {
        responseData = verifyStub;
      } else if (payload?.name === STAGES.ENTITY_SEARCH) {
        responseData = searchStub;
      } else if (payload?.name === STAGES.DIRECTOR) {
        responseData = listStub;
      } else if (payload?.name === STAGES.GST_GET_LIST) {
        responseData = soleStub;
      } else if (
        payload?.name === STAGES.PREFERENCE ||
        payload?.name === STAGES.IDENTIFY_BUSINESS ||
        payload?.name === STAGES.TRANSACTION ||
        payload?.name === STAGES.BUSINESS ||
        payload?.name === STAGES.GST_GET_LIST ||
        payload?.name === STAGES.SAVE ||
        payload?.name === STAGES.IDENTIFY_APPLICANT ||
        payload?.name === STAGES.DELETE
      ) {
        responseData = submitStub;
      }

      if (payload?.name === STAGES.CONTACT) {
        dispatch(stagesAction.updateAppRefNo(responseData));
      } else if (payload?.name === STAGES.ENTITY_SEARCH) {
        dispatch(stagesAction.updateEntityDetails(responseData));
      }
      return responseData;
    }
  }
}
