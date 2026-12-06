import { useDispatch, useSelector } from 'react-redux';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ModernEye, Trash, Upload } from 'sc-nitro-icons';
import { FileUpload as NitroFileUpload, Label } from 'sc-nitro-ui-web';

import UploadPreview from '../upload/upload-preview';
import { manipulateState } from '../../store/file-slice';
import type { FileEntry } from '../../store/file-slice';
import { uploadFile } from '../../services/file-upload-service';
import APP_CONSTANTS from '../../assets/lang/en/json/constants.json';
import type { KeyWithAnyModel, StoreModel, UploadStatus } from '../../model/common-model';
import { fieldError } from '../../utils/fieldLevelError';
import { FIELD_NAME } from '../../assets/lang/en/json/fieldName.json';

import './document-upload.scss';

const {
  UPLOAD,
  FILE_UPLOAD,
  VALIDATION_MESSAGES,
  Y_N_VALUES,
  NUMBERS,
  JS_TYPES,
  ADDITIONAL_DOCUMENT,
} = APP_CONSTANTS;
const EMPTY_STATE: FileEntry = {};
const UPLOADING_DISPLAY_TEXT = UPLOAD.UPLOADING_DISPLAY_TEXT;
const RETRIEVED_PREVIEW_FIELDS = new Set<string>([
  FIELD_NAME.CERTIFICATE_OF_INCORPORATION,
  FIELD_NAME.MEMORANDUM_OF_ASSOCIATION,
]);

/*
 * Checks whether the current upload error is a client-side validation error.
 */
const isUploadValidationError = (error = '') =>
  [UPLOAD.FORMAT_ERROR, UPLOAD.SIZE_ERROR].includes(error);

/*
 * Handles document upload, validation, clear, and preview behaviors for a form field.
 */
const DocumentUpload = (props: KeyWithAnyModel) => {
  const dispatch = useDispatch();
  const abortRef = useRef<AbortController | null>(null);
  const [localError, setLocalError] = useState('');
  const isAdditionalDocumentMode = !!props.onDocumentChange;
  const fieldName = props?.data?.fieldName;
  const uploadStateKey =
    isAdditionalDocumentMode && props?.instanceId ? `${fieldName}_${props.instanceId}` : fieldName;

  const getSafeStringValue = useCallback(
    (value: unknown): string =>
      typeof value === JS_TYPES.STRING && (value as string).trim().length > NUMBERS.ZERO
        ? (value as string)
        : '',
    []
  );

  const getSafeNumberValue = useCallback((value: unknown): number => {
    const numericValue = typeof value === JS_TYPES.NUMBER ? (value as number) : Number(value);
    return Number.isFinite(numericValue) ? numericValue : NUMBERS.ZERO;
  }, []);

  /*
   * Reads the current stage id used for staged hydration lookup.
   */
  const currentStage = useSelector((state: StoreModel) => state.stages?.currentStage);
  const applicantNo = useSelector((state: StoreModel) =>
    String(
      state.stages?.stages?.[APP_CONSTANTS.STORE_KEY.APPLICATION]?.[
        APP_CONSTANTS.STORE_KEY.ACTIVE_APPLICANT_NO
      ] ??
        state.stages?.applicantNo ??
        UPLOAD.DEFAULT_APPLICANT_NO
    )
  );
  /*
   * Reads global field-level validation errors from the stage slice.
   */
  const fieldErrorSelector = useSelector((state: StoreModel) => state.stages?.error);
  const isMandatoryField = useSelector(
    (state: StoreModel) => state.stages?.mandatoryFields?.includes(fieldName) ?? false
  );
  /*
   * Reads staged document value used for hydration.
   */
  const stagedDocument = useSelector((state: StoreModel) => {
    if (isAdditionalDocumentMode) {
      return null;
    }
    const stageApplicant = state.stages?.stages?.applicants?.[currentStage] as KeyWithAnyModel;
    const stageDoc = stageApplicant?.[fieldName];
    return stageDoc || null;
  });
  /*
   * Reads pre-retrieved documents used for preview-only fields (COI/MOA).
   */
  const retrievedDocument = useSelector((state: StoreModel) => {
    const documents = state.stages?.stages?.applicants?.identifyApplicantResponse?.documents;

    if (!documents) {
      return null;
    }

    if (Array.isArray(documents)) {
      return documents.find((doc: KeyWithAnyModel) => doc?.fieldName === fieldName) ?? null;
    }

    return ((documents as KeyWithAnyModel)?.[fieldName] as KeyWithAnyModel) ?? null;
  });
  /*
   * Reads this upload field's file/status/error state from the files slice.
   */
  const {
    file,
    status = FILE_UPLOAD.STATUS.IDLE,
    error = '',
    docId = '',
    isDeleted = false,
    isManualUpload = false,
  } = useSelector((state: StoreModel) => state.files[uploadStateKey] ?? EMPTY_STATE);

  const value = status !== UPLOAD.UPLOAD_STATUS.UPLOADING && docId ? (docId as string) : '';
  const sourceFile = file instanceof File ? file : null;
  const displayStatus =
    status === UPLOAD.UPLOAD_STATUS.PREVIEW ? FILE_UPLOAD.STATUS.SUCCESS : status;

  useEffect(() => {
    if (
      !fieldName ||
      !uploadStateKey ||
      status !== FILE_UPLOAD.STATUS.IDLE ||
      sourceFile ||
      isDeleted
    ) {
      return;
    }

    const doc = stagedDocument as KeyWithAnyModel;
    const rawName = getSafeStringValue(doc?.filename || doc?.fileName);
    const rawFile64 = getSafeStringValue(doc?.file64 || doc?.base64);

    if (!rawName && !rawFile64) {
      return;
    }

    const filename = rawName || `${fieldName}.${getSafeStringValue(doc?.extension).toLowerCase()}`;
    const extension = filename.split('.').pop()?.toLowerCase() || '';
    const mimeType = getSafeStringValue(doc?.type || doc?.fileType).trim();
    const base64File = rawFile64.startsWith('data:')
      ? rawFile64
      : `data:${mimeType};base64,${rawFile64}`;

    dispatch(
      manipulateState({
        fieldName: uploadStateKey,
        file: new File([], filename, { type: mimeType }),
        base64File,
        fileName: filename,
        fileSize: getSafeNumberValue(doc?.size),
        fileType: mimeType,
        fileExtenstion: extension,
        docId: filename,
        status: FILE_UPLOAD.STATUS.SUCCESS,
        isDeleted: false,
        isManualUpload: false,
        error: '',
      })
    );
  }, [
    dispatch,
    fieldName,
    getSafeNumberValue,
    getSafeStringValue,
    isDeleted,
    sourceFile,
    stagedDocument,
    status,
    uploadStateKey,
  ]);

  const isRetrievedPreviewOnly =
    !!fieldName && RETRIEVED_PREVIEW_FIELDS.has(fieldName) && !!retrievedDocument;

  /*
   * Propagates the latest upload value to parent field handlers.
   */
  const handleChange = (nextValue: string) => {
    if (isAdditionalDocumentMode) {
      return;
    }
    if (props.handleCallback) {
      props.handleCallback({ fieldName }, nextValue);
    }
    if (props.handleFieldDispatch) {
      props.handleFieldDispatch(fieldName, nextValue);
    }
  };

  useEffect(() => {
    if (isRetrievedPreviewOnly) {
      // Report presence to parent validation only. Keep the document object in
      // the API response; do not replace it with a string in Redux user input.
      props.handleCallback?.(
        { fieldName },
        getSafeStringValue(retrievedDocument?.docId) ||
          getSafeStringValue(retrievedDocument?.filename || retrievedDocument?.fileName) ||
          fieldName
      );
      return;
    }

    if (status === UPLOAD.UPLOAD_STATUS.SUCCESS || isDeleted) {
      handleChange(value);
    }
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, [
    isDeleted,
    isRetrievedPreviewOnly,
    isMandatoryField,
    retrievedDocument,
    currentStage,
    status,
    value,
  ]);

  /*
   * Clears the selected/uploaded file state and marks the field as deleted.
   */
  const handleClear = () => {
    setLocalError('');

    dispatch(
      manipulateState({
        fieldName: uploadStateKey,
        status: FILE_UPLOAD.STATUS.IDLE,
        file: '',
        fileName: '',
        fileSize: '',
        docId: '',
        error: '',
        progress: NUMBERS.ZERO,
        isDeleted: true,
        isManualUpload: false,
      })
    );

    if (props.onRemove) {
      props.onRemove();
    }
  };

  /*
   * Opens the preview state for the currently uploaded file.
   */
  const handlePreview = () => {
    dispatch(
      manipulateState({
        fieldName: uploadStateKey,
        status: UPLOAD.UPLOAD_STATUS.PREVIEW,
      })
    );
  };

  /*
   * Normalizes filename/base64/mime values and opens preview state.
   */
  const handlePreviewOpen = (filename: string, file64: string, mimeType: string) => {
    if (!filename || !file64 || !fieldName) {
      return;
    }

    const base64File = file64.startsWith('data:')
      ? file64
      : `data:${mimeType || ''};base64,${file64}`;

    dispatch(
      manipulateState({
        fieldName,
        file: { name: filename, type: mimeType } as File,
        base64File,
        status: UPLOAD.UPLOAD_STATUS.PREVIEW,
      })
    );
  };

  /*
   * Opens preview for documents coming from retrieved identify-applicant response.
   */
  const handleRetrievedPreview = () => {
    if (!retrievedDocument) {
      return;
    }

    const filename =
      getSafeStringValue(retrievedDocument?.filename || retrievedDocument?.fileName) ||
      getSafeStringValue(fieldName);
    const rawFile64 = getSafeStringValue(retrievedDocument?.file64 || retrievedDocument?.base64);
    const mimeType = getSafeStringValue(
      retrievedDocument?.type || retrievedDocument?.fileType
    ).trim();

    handlePreviewOpen(filename, rawFile64, mimeType);
  };

  /*
   * Cancels any in-progress upload request and resets its transient state.
   */
  const handleUploadCancel = () => {
    if (abortRef.current) {
      dispatch(
        manipulateState({
          fieldName: uploadStateKey,
          file: '',
          docId: '',
          progress: NUMBERS.ZERO,
          status: FILE_UPLOAD.STATUS.IDLE,
          error: UPLOAD.ABORT_ERROR_NAMES[1],
        })
      );
      abortRef.current.abort();
      abortRef.current = null;
    }
  };

  /*
   * Validates file extension and size before the upload request is sent.
   */
  const handleValidate = (selectedFile: File): string | null => {
    const extension = selectedFile.name.split('.').pop()?.toLowerCase() ?? '';
    let errMsg = '';
    if (!UPLOAD.ACCEPTED_FILE_EXTENSIONS.includes(extension)) {
      errMsg = UPLOAD.FORMAT_ERROR;
    }
    if (selectedFile.size > UPLOAD.MAX_FILE_SIZE_BYTES) {
      errMsg = UPLOAD.SIZE_ERROR;
    }
    setLocalError(errMsg);
    if (errMsg) {
      handleChange('');
    }
    return errMsg;
  };

  /*
   * Reads file content, uploads it, and syncs additional-document metadata when needed.
   */
  const handleUpload = async (selectedFile: File) => {
    if (selectedFile) {
      if (isAdditionalDocumentMode && !props?.data?.docName) {
        setLocalError(ADDITIONAL_DOCUMENT.ERROR_MESSAGES.SELECT_TYPE_BEFORE_UPLOAD);
        return;
      }
      if (
        isAdditionalDocumentMode &&
        props?.data?.docName === ADDITIONAL_DOCUMENT.OTHER_DOCUMENT_TYPE_CODE &&
        !getSafeStringValue(props?.data?.otherdocName)
      ) {
        setLocalError(ADDITIONAL_DOCUMENT.ERROR_MESSAGES.ENTER_NAME_BEFORE_UPLOAD);
        return;
      }
      const uploadMetadata = {
        docName: props?.data?.docName,
        applicantNo: props?.data?.applicantNo ?? applicantNo,
      };
      setLocalError('');
      if (abortRef.current) {
        abortRef.current.abort();
      }
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const base64File: string = await new Promise((res, rej) => {
          const reader = new FileReader();
          reader.onload = () => res(reader.result as string);
          reader.onerror = (err) => rej(err);
          reader.readAsDataURL(selectedFile);
        });

        if (abortRef.current) {
          await uploadFile({
            dispatch,
            fieldName: uploadStateKey,
            file: selectedFile,
            base64File,
            signal: abortRef.current.signal,
            currentStageId: currentStage,
            applicantNo: uploadMetadata.applicantNo,
            docName: uploadMetadata.docName,
            otherdocName: props?.data?.otherdocName,
            stageStoreFieldName: fieldName,
          });
          dispatch(manipulateState({ fieldName: uploadStateKey, isManualUpload: true }));
        }

        if (isAdditionalDocumentMode) {
          props.onDocumentChange({
            filename: selectedFile.name,
            extension: selectedFile.name.split('.').pop()?.toLowerCase() || '',
            size: selectedFile.size,
            file64: base64File.split(',')[NUMBERS.ONE] || '',
            docName: props?.data?.docName,
            otherdocName: props?.data?.otherdocName,
          });
        }
      } catch {
        setLocalError(VALIDATION_MESSAGES.UPLOAD_FAILED);
        handleChange('');
      }
    }
  };

  const requiredErrorMessage = VALIDATION_MESSAGES.REQUIRED_FIELD.replace(
    VALIDATION_MESSAGES.LABEL,
    props?.data?.label_name?.trim() || VALIDATION_MESSAGES.DEFAULT_FIELD_LABEL
  );

  const derivedError = (() => {
    if (status === FILE_UPLOAD.STATUS.UPLOADING) {
      return '';
    }
    if (status === FILE_UPLOAD.STATUS.ERROR && isUploadValidationError(error)) {
      return error;
    }
    if (props.suppressRequiredError) return '';
    if (
      fieldError(fieldErrorSelector, props.data) &&
      !value &&
      props?.data?.mandatory === Y_N_VALUES.Y
    ) {
      return requiredErrorMessage;
    }
    if (!value && props?.data?.mandatory === Y_N_VALUES.Y && isDeleted) {
      return requiredErrorMessage;
    }
    return '';
  })();

  const displayedError = localError || derivedError;
  const showRequiredErrorBelowLabel =
    !isAdditionalDocumentMode &&
    !!props?.data?.label_name &&
    !localError &&
    derivedError === requiredErrorMessage;
  const labelError = showRequiredErrorBelowLabel ? derivedError : '';
  const controlError = showRequiredErrorBelowLabel ? '' : displayedError;

  const subtitle = status === FILE_UPLOAD.STATUS.ERROR ? FILE_UPLOAD.ZONE_TEXT.ERROR : '';

  const uploadZoneContent =
    status === FILE_UPLOAD.STATUS.UPLOADING ? (
      UPLOADING_DISPLAY_TEXT
    ) : (
      <span className="upload__idle-content">
        <span>{FILE_UPLOAD.ZONE_TEXT.IDLE}</span>
        <Upload />
      </span>
    );

  const displayFile = useMemo(() => {
    if (!sourceFile) {
      return sourceFile;
    }

    if (status === FILE_UPLOAD.STATUS.UPLOADING) {
      return new File([], UPLOADING_DISPLAY_TEXT, {
        type: sourceFile.type,
      });
    }

    if (displayStatus !== FILE_UPLOAD.STATUS.SUCCESS) {
      return sourceFile;
    }

    return new File([], FILE_UPLOAD.ZONE_TEXT.SUCCESS, {
      type: sourceFile.type,
    });
  }, [sourceFile, status, displayStatus]);

  const labelContent = props?.data?.label_name ? (
    <div className="upload__label-wrapper">
      <Label className="label" htmlFor={fieldName}>
        {props?.data?.label_name}
      </Label>
      {labelError && <span className="upload__error upload__error--label">{labelError}</span>}
    </div>
  ) : null;

  const retrievedPreviewButton = (
    <button
      type="button"
      className="upload__preview-pill"
      onClick={handleRetrievedPreview}
      aria-label={FILE_UPLOAD.PREVIEW_LABEL}
    >
      {FILE_UPLOAD.PREVIEW_LABEL}
    </button>
  );

  if (!fieldName || !uploadStateKey) {
    return null;
  }

  if (isRetrievedPreviewOnly) {
    return (
      <div className="upload upload--document">
        {labelContent}

        <div className="upload__control-wrapper doc-upload-control">
          <div className="upload__file-wrapper">{retrievedPreviewButton}</div>
          {controlError && <span className="upload__error">{controlError}</span>}
        </div>

        <UploadPreview fieldName={fieldName} hideCancelAndReset={true} />
      </div>
    );
  }

  return (
    <div className="upload upload--document">
      {labelContent}

      <div className="upload__control-wrapper doc-upload-control">
        <div className="upload__file-wrapper">
          {isAdditionalDocumentMode && !props.hideRemove && (
            <div className="upload__remove-pile">
              <button
                type="button"
                className="upload__remove-btn"
                aria-label={FILE_UPLOAD.REMOVE_LABEL}
                onClick={() => {
                  handleClear();
                  props.onRemoveRow?.();
                }}
                disabled={status === FILE_UPLOAD.STATUS.UPLOADING}
              >
                <Trash />
              </button>
            </div>
          )}

          <NitroFileUpload
            className={`doc-upload-control ${status === FILE_UPLOAD.STATUS.IDLE ? 'nitro-ui__FileUpload-module__idle' : ''} ${status === FILE_UPLOAD.STATUS.UPLOADING ? 'doc-upload-control--uploading' : ''}`}
            accept={UPLOAD.ACCEPTED_FILE_TYPES}
            maxSize={UPLOAD.MAX_FILE_SIZE_BYTES}
            file={displayFile}
            status={displayStatus as UploadStatus}
            subtitle={subtitle}
            uploadZoneContent={uploadZoneContent}
            onFileSelect={handleUpload}
            onFileClear={handleClear}
            onUploadCancel={handleUploadCancel}
            onValidate={handleValidate}
            aria-label={fieldName}
            data-testid={fieldName}
          />
          {displayStatus === FILE_UPLOAD.STATUS.SUCCESS && (
            <button
              type="button"
              className="upload__success-icon"
              onClick={handlePreview}
              aria-label={FILE_UPLOAD.PREVIEW_LABEL}
            >
              <ModernEye />
            </button>
          )}
        </div>
        {controlError && <span className="upload__error">{controlError}</span>}
      </div>
      <UploadPreview
        fieldName={uploadStateKey}
        handleClear={handleClear}
        hideCancelAndReset={!isManualUpload}
      />
    </div>
  );
};

export default DocumentUpload;
