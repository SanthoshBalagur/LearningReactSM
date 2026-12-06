import { HTTP_HEADERS, SESSION_AUTH_DETAILS } from '../assets/lang/en/json/constants.json';

const { CSL_ACCESS_TOKEN, CSL_REFRESH_TOKEN, EXPIRES_IN, REFRESH_TIME } = SESSION_AUTH_DETAILS;

export interface RefreshTokenResponse {
  accessToken: string | undefined;
  refreshToken: string | undefined;
  expiresIn: string | undefined;
  refreshTime: string | undefined;
}

export const fetchRefreshToken = async (storeData: {
  appRefNo: string;
  token: { accessToken: string; refreshToken: string };
}): Promise<RefreshTokenResponse | undefined> => {
  const baseUrl = `${import.meta.env.VITE_BASE_URL}`;

  const refreshUrl = `${baseUrl}${import.meta.env.VITE_TOKEN}${storeData.appRefNo}${import.meta.env.VITE_REFRESH}`;
  const options = {
    method: HTTP_HEADERS.POST,
    headers: {
      ...HTTP_HEADERS.JSON_REQUEST_HEADER,
      ...HTTP_HEADERS.JSON_ACCEPT_HEADER,
      [HTTP_HEADERS.AUTHORIZATION]: `${HTTP_HEADERS.BEARER_SCHEME} ${storeData.token['accessToken']}`,
      [HTTP_HEADERS.REFRESH_TOKEN]: storeData.token['refreshToken'],
    },
    body: JSON.stringify({
      uwxReference: storeData.appRefNo,
    }),
  };
  try {
    if (navigator.onLine) {
      const response = await fetch(refreshUrl, options);
      if (!response.ok) {
        throw new Error(`Token refresh failed with status ${response.status}`);
      }
      return {
        refreshToken: response.headers.get(CSL_REFRESH_TOKEN) ?? undefined,
        accessToken: response.headers.get(CSL_ACCESS_TOKEN) ?? undefined,
        expiresIn: response.headers.get(EXPIRES_IN) ?? undefined,
        refreshTime: response.headers.get(REFRESH_TIME) ?? undefined,
      };
    }
  } catch {
    return undefined;
  }
};
