import { store } from '../store/store';
import { manipulateState } from '../store/file-slice';
import {
  ADDITIONAL_DOCUMENT,
  HTTP_HEADERS,
  STORE_KEY,
  UPLOAD,
} from '../assets/lang/en/json/constants.json';

// Temporary static codes; replace these with the confirmed backend mappings.
export const ADDITIONAL_DOCUMENT_TYPES = ADDITIONAL_DOCUMENT.DOCUMENT_TYPES;
const token = store.getState().token;

const resolveApplicantNo = (applicantNo?: string) => {
  const stages = store.getState().stages;
  return String(
    applicantNo ??
      stages?.stages?.[STORE_KEY.APPLICATION]?.[STORE_KEY.ACTIVE_APPLICANT_NO] ??
      stages?.applicantNo ??
      UPLOAD.DEFAULT_APPLICANT_NO
  );
};

/** Shape of the payload required to perform a document upload. */
export type UploadPayload = {
  fieldName: string;
  file: File;
  signal: AbortSignal;
  currentStageId: string;
  base64File: string;
  applicantNo?: string;
  docName?: string;
  otherdocName?: string;
  dispatch: typeof store.dispatch;
  stageStoreFieldName?: string;
};

/**
 * Resolves the document type/category metadata required by the upload API
 * for a given field name (e.g. signature specimen). Returns an empty object
 * for unrecognized fields.
 */
export const docInfo = (fieldName: string, currentStageId?: string, docName?: string) => {
  if (docName) {
    const document = ADDITIONAL_DOCUMENT_TYPES.find((item) => item.docName === docName);
    if (!document) {
      throw new Error(ADDITIONAL_DOCUMENT.ERROR_MESSAGES.DOCUMENT_MAPPING_NOT_FOUND);
    }
    return { docType: document.docType, docCategory: document.docCategory };
  }
  // const { docDatas }: any = store.getState().file;
  void fieldName;
  void currentStageId;
  return {
    docType: UPLOAD.UPLOAD_DOC_INFO.SIGNATURE_SPECIMEN.DOC_TYPE,
    docCategory: UPLOAD.UPLOAD_DOC_INFO.SIGNATURE_SPECIMEN.DOC_CATEGORY,
  };
};

/** Builds the base document API URL using the current application reference number from the store. */
export const baseUrl = () => {
  const { stages = {} } = store.getState() as unknown as { stages?: { appRefNo?: string } };
  return `${import.meta.env.VITE_BASE_URL}${import.meta.env.VITE_DOCUMENT}${stages.appRefNo}`;
};

/**
 * Uploads a file for the given field via XHR (to support upload progress and cancellation),
 * dispatching Redux state updates for progress, success, and error outcomes.
 * Resolves with the parsed API response data, or a fallback object when no
 * document type/category metadata is available for the field.
 */
export const uploadFile = async ({
  fieldName,
  file,
  signal,
  currentStageId,
  base64File,
  applicantNo,
  docName,
  otherdocName,
  dispatch,
}: UploadPayload) => {
  const {
    docType: resolvedDocType = UPLOAD.UPLOAD_DOC_INFO.SIGNATURE_SPECIMEN.DOC_TYPE,
    docCategory: resolvedDocCategory = UPLOAD.UPLOAD_DOC_INFO.SIGNATURE_SPECIMEN.DOC_CATEGORY,
  } = docInfo(fieldName, currentStageId, docName);
  const resolvedApplicantNo = resolveApplicantNo(applicantNo);

  const formData = new FormData();
  formData.append(UPLOAD.UPLOAD_FORM_DATA_KEYS.FILE, file);
  formData.append(UPLOAD.UPLOAD_FORM_DATA_KEYS.APPLICANT_NO, resolvedApplicantNo);
  formData.append(UPLOAD.UPLOAD_FORM_DATA_KEYS.FILE64, base64File);
  formData.append(UPLOAD.UPLOAD_FORM_DATA_KEYS.FILE_NAME, file.name);
  if (docName) {
    formData.append(UPLOAD.UPLOAD_FORM_DATA_KEYS.DOC_NAME, docName);
  }
  if (otherdocName) {
    formData.append(UPLOAD.UPLOAD_FORM_DATA_KEYS.OTHER_DOC_NAME, otherdocName);
  }
  formData.append(UPLOAD.UPLOAD_FORM_DATA_KEYS.SIZE, file.size.toString());
  formData.append(UPLOAD.UPLOAD_FORM_DATA_KEYS.EXTENSION, file.name.split('.').pop() ?? '');
  formData.append(UPLOAD.UPLOAD_FORM_DATA_KEYS.DOC_TYPE_CODE, resolvedDocType);
  formData.append(UPLOAD.UPLOAD_FORM_DATA_KEYS.DOC_CATEGORY_CODE, resolvedDocCategory);

  dispatch(
    manipulateState({
      fieldName,
      progress: 0,
      status: UPLOAD.UPLOAD_STATUS.UPLOADING,
      file: file,
      base64File: base64File,
      fileName: file.name as string | undefined,
      fileSize: file.size as number | undefined,
      fileType: file.type as string | undefined,
      fileExtenstion: file.name.split('.')[1] || UPLOAD.DEFAULT_FILE_EXTENSION,
    })
  );

  const { status: httpStatus, data } = await new Promise<{ status: number; data: unknown }>(
    (resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open(UPLOAD.HTTP_METHOD.POST, `${baseUrl()}${import.meta.env.VITE_UPLOAD}`);
      Object.entries({
        ...UPLOAD.ACCEPT_JSON_HEADER,
        Authorization: UPLOAD.AUTH_TOKEN,
      }).forEach(([key, headerValue]) => {
        xhr.setRequestHeader(key, headerValue as string);
      });

      xhr.upload.onprogress = (event: ProgressEvent) => {
        if (event.lengthComputable) {
          dispatch(
            manipulateState({
              fieldName,
              progress: Math.round((event.loaded * 100) / (event.total || 1)),
            })
          );
        }
      };

      xhr.onload = () => {
        const parsedData: unknown = (() => {
          try {
            return xhr.responseText ? JSON.parse(xhr.responseText) : null;
          } catch {
            return null;
          }
        })();
        resolve({ status: xhr.status, data: parsedData });
      };

      xhr.onerror = () => reject(new Error(UPLOAD.NETWORK_ERROR_MESSAGE));
      xhr.onabort = () =>
        reject(new DOMException(UPLOAD.UPLOAD_ABORTED_MESSAGE, UPLOAD.ABORT_ERROR_NAME));

      if (signal) {
        if (signal.aborted) {
          xhr.abort();
        } else {
          signal.addEventListener(UPLOAD.ABORT_EVENT_NAME, () => xhr.abort());
        }
      }

      xhr.send(formData);
    }
  );

  if (httpStatus < 200 || httpStatus >= 300) {
    dispatch(
      manipulateState({
        fieldName,
        progress: 100,
        error: UPLOAD.GENERIC_ERROR_MESSAGE,
        status: UPLOAD.UPLOAD_STATUS.ERROR,
      })
    );
    throw new Error(`${UPLOAD.FILE_UPLOAD_ERRORS.UPLOAD_FAILED}${httpStatus}`);
  } else {
    const responseDocId =
      typeof (data as { docId?: unknown })?.docId === 'string' &&
      ((data as { docId?: unknown }).docId as string).trim().length > 0
        ? ((data as { docId?: unknown }).docId as string)
        : file.name;

    dispatch(
      manipulateState({
        fieldName,
        progress: 100,
        error: UPLOAD.GENERIC_ERROR_MESSAGE,
        status: UPLOAD.UPLOAD_STATUS.SUCCESS,
        docId: responseDocId,
        isDeleted: false,
      })
    );
  }
  return data;
};

/** Deletes an additional document using the same metadata as its upload. */
export const deleteFile = async ({
  docName,
  applicantNo,
}: {
  docName: string;
  applicantNo?: string;
}) => {
  if (!docName) {
    throw new Error(ADDITIONAL_DOCUMENT.ERROR_MESSAGES.SELECT_TYPE_BEFORE_DELETE);
  }
  const { docType, docCategory } = docInfo('', undefined, docName);
  const response = await fetch(`${baseUrl()}${import.meta.env.VITE_DELETE}`, {
    method: UPLOAD.HTTP_METHOD.POST,
    headers: {
      ...UPLOAD.ACCEPT_JSON_HEADER,
      ...HTTP_HEADERS.JSON_REQUEST_HEADER,
      [HTTP_HEADERS.AUTHORIZATION]: `${HTTP_HEADERS.BEARER_SCHEME} ${token?.accessToken}`,
      [HTTP_HEADERS.REFRESH_TOKEN]: token?.refreshToken,
    },
    body: JSON.stringify({ applicantNo: resolveApplicantNo(applicantNo), docType, docCategory }),
  });
  if (!response.ok) {
    throw new Error(`${UPLOAD.FILE_UPLOAD_ERRORS.DELETE_FAILED}${response.status}`);
  }
};
