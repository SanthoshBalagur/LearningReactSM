import { useDispatch, useSelector } from 'react-redux';
import { Fragment, useRef, useEffect, useState } from 'react';
import { FileUpload as NitroFileUpload, Label, InlineFeedBack } from 'sc-nitro-ui-web';

import UploadPreview from './upload-preview';
import { manipulateState } from '../../store/file-slice';
import type { FileEntry } from '../../store/file-slice';
import { uploadFile } from '../../services/file-upload-service';
import { UPLOAD } from '../../assets/lang/en/json/constants.json';
import type { KeyWithAnyModel, StoreModel, UploadStatus } from '../../model/common-model';

import './upload.scss';
import { fieldError } from '../../utils/fieldLevelError';

/**
 * Renders the default placeholder content shown inside the empty upload drop-zone,
 * prompting the user to take a picture or choose a file.
 */
const UploadContent = () => {
  return (
    <Fragment>
      <span className="upload__blue">{UPLOAD.UPLOAD_CHOOSE.UPLOAD_TAKE_A_PICTURE}</span>
      <span className="upload__grey">{UPLOAD.UPLOAD_CHOOSE.UPLOAD_OR}</span>
      <span className="upload__blue">{UPLOAD.UPLOAD_CHOOSE.UPLOAD_CHOOSE_A_FILE}</span>
    </Fragment>
  );
};

/**
 * Converts a raw byte count (number or numeric string) into a human readable
 * megabyte string with one decimal place. Returns an empty string for invalid input.
 */
const formatFileSizeMb = (sizeInBytes?: number | string) => {
  const numericSize = typeof sizeInBytes === 'string' ? Number(sizeInBytes) : sizeInBytes;
  if (!numericSize || Number.isNaN(numericSize)) {
    return '';
  }
  return `${(numericSize / (1024 * 1024)).toFixed(1)} ${UPLOAD.FILE_SIZE_MB}`;
};

/** Stable empty-object fallback used when no upload state exists yet for a field. */
const EMPTYSTATE: FileEntry = {};

/** Checks whether a given error string represents a client-side upload validation error (format/size). */
const isUploadValidationError = (error = '') =>
  [UPLOAD.FORMAT_ERROR, UPLOAD.SIZE_ERROR].includes(error);

/** Determines if an upload field must be filled, based on its mandatory/conditional flag. */
const isMandatoryUploadField = (mandatory?: string) =>
  mandatory === 'Y' || mandatory === 'Conditional';

const FileUpload = (props: KeyWithAnyModel) => {
  /**
   * Redux dispatch used to update upload/file state and notify field-level error state.
   */
  const dispatch = useDispatch();

  /**
   * Hook: useRef
   * Reference to the upload widget's wrapping div, reserved for imperative access.
   */
  const fileUploadRef = useRef<HTMLDivElement>(null);

  /**
   * Hook: useRef
   * Holds the AbortController for the in-flight upload request so it can be cancelled.
   */
  const abortRef = useRef<AbortController | null>(null);

  /**
   * Hook: useState
   * Tracks a local, immediate validation error message (format/size) prior to upload.
   */
  const [fieldErr, setFieldErr] = useState<string>('');

  /**
   * Hook: useSelector
   * Reads this field's upload state (file, error, status, progress, size, docId, isDeleted)
   * from the files slice, falling back to an empty state object.
   */
  const {
    file = '',
    error = '',
    status = UPLOAD.UPLOAD_STATUS.IDLE,
    progress = 0,
    fileSize,
    docId = '',
    isDeleted = false,
  } = useSelector((state: StoreModel) => state.files[props.data.fieldName] ?? EMPTYSTATE);

  /**
   * Hook: useSelector
   * Reads current field-level validation errors from the stages slice.
   */
  const fieldErrorSelector = useSelector((state: StoreModel) => state.stages?.error);

  /**
   * Hook: useSelector
   * Reads the current stage identifier, used when initiating the upload request.
   */
  const currentStages = useSelector((state: StoreModel) => state.stages?.currentStage);

  /**
   * Derived value representing the committed document id, only considered valid
   * once the upload is no longer in the "uploading" state.
   */
  const value =
    ![UPLOAD.UPLOAD_STATUS.UPLOADING].includes(status) && docId ? (docId as string) : '';

  /**
   * Notifies parent form callbacks (local override state and Redux dispatch)
   * whenever the resolved upload value changes.
   */
  const handleChange = (nextValue: string) => {
    if (props.handleCallback) {
      props.handleCallback({ fieldName: props.data.fieldName }, nextValue);
    }
    if (props.handleFieldDispatch) {
      props.handleFieldDispatch(props.data.fieldName, nextValue);
    }
  };
  /**
   * Hook: useEffect
   * Propagates the resolved value up to parent form callbacks whenever the upload
   * succeeds or the file is deleted.
   */
  useEffect(() => {
    if (status === UPLOAD.UPLOAD_STATUS.SUCCESS || isDeleted) {
      handleChange(value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDeleted, status, value]);

  /**
   * Computes the appropriate error message to display based on upload status,
   * validation errors, and mandatory-field rules. Evaluated during render.
   */
  const derivedError = (() => {
    if (status === UPLOAD.UPLOAD_STATUS.UPLOADING) {
      return '';
    }
    if (status === UPLOAD.UPLOAD_STATUS.ERROR && isUploadValidationError(error)) {
      return error;
    }
    if (fieldError(fieldErrorSelector, props.data) && !value) {
      return UPLOAD.UPLOAD_MANDATE;
    }
    if (!value && isMandatoryUploadField(props?.data?.mandatory) && isDeleted) {
      return UPLOAD.UPLOAD_MANDATE;
    }
    return '';
  })();

  /** Final error message shown to the user, preferring an immediate local validation error. */
  const displayedError = fieldErr || derivedError;

  /**
   * Reads the selected file as a base64 data URL, then dispatches the upload
   * request via the file upload service (aborting any prior in-flight upload).
   */
  const handleUpload = async (file: File) => {
    if (file) {
      setFieldErr('');
      if (abortRef.current) {
        abortRef.current.abort();
      }
      const controller = new AbortController();
      abortRef.current = controller;
      const base64File: string = await new Promise((res, rej) => {
        if (file) {
          const reader = new FileReader();
          reader.onload = () => res(reader.result as string);
          reader.onerror = (err) => rej(err);
          reader.readAsDataURL(file);
        }
      });
      if (abortRef.current) {
        await uploadFile({
          dispatch,
          fieldName: props.data.fieldName,
          file,
          base64File,
          signal: abortRef.current.signal,
          currentStageId: currentStages,
        });
      }
    }
  };

  /**
   * Resets this field's upload state to idle, clearing the file and marking it as deleted.
   */
  const handleClear = () => {
    dispatch(
      manipulateState({
        fieldName: props.data.fieldName,
        status: UPLOAD.UPLOAD_STATUS.IDLE,
        file: '',
        fileName: '',
        fileSize: '',
        docId: '',
        error: '',
        progress: 0,
        isDeleted: true,
      })
    );
  };

  /**
   * Switches the field's upload state to "preview" so the uploaded file can be viewed.
   */
  const handlePreview = () => {
    dispatch(
      manipulateState({
        fieldName: props.data.fieldName,
        status: UPLOAD.UPLOAD_STATUS.PREVIEW,
      })
    );
  };

  /**
   * Aborts an in-progress upload request and resets the field state to idle with an error.
   */
  const handleUploadCancel = () => {
    if (abortRef.current) {
      dispatch(
        manipulateState({
          file: '',
          docId: '',
          progress: 0,
          status: UPLOAD.UPLOAD_STATUS.IDLE,
          error: UPLOAD.ABORT_ERROR_NAMES[1],
          fieldName: props.data.fieldName,
        })
      );
      abortRef.current.abort();
      abortRef.current = null;
    }
  };

  /**
   * Validates a selected file's extension and size against allowed constraints,
   * storing and returning any resulting error message.
   */
  const handleValidate = (file: File): string | null => {
    const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
    let errMsg = '';
    if (!UPLOAD.ACCEPTED_FILE_EXTENSIONS.includes(extension)) {
      errMsg = UPLOAD.FORMAT_ERROR;
    }
    if (file.size > UPLOAD.MAX_FILE_SIZE_BYTES) {
      errMsg = UPLOAD.SIZE_ERROR;
    }
    setFieldErr(errMsg);
    return errMsg;
  };

  /** Subtitle text shown under the upload widget, reflecting progress, completion, or error state. */
  const subtitle =
    status === UPLOAD.UPLOAD_STATUS.UPLOADING
      ? `${UPLOAD.UPLOAD_STATUS.UPLOADING}... ${progress}%`
      : status === UPLOAD.UPLOAD_STATUS.SUCCESS
        ? `${UPLOAD.UPLOAD_STATUS.COMPLETED} ${formatFileSizeMb(fileSize)}`
        : status === UPLOAD.UPLOAD_STATUS.ERROR
          ? error
          : props?.data?.sign_title_info || UPLOAD.SUB_TITLE;

  if (!props?.data?.fieldName) {
    return null;
  }

  if (status === UPLOAD.UPLOAD_STATUS.PREVIEW) {
    return <UploadPreview fieldName={props.data.fieldName} handleClear={handleClear} />;
  }

  return (
    <Fragment>
      <div className="upload__container">
        <div className="upload__field">
          <div className="upload__field__label">
            <Label htmlFor={props?.data?.fieldName}>{props?.data?.label_name}</Label>
            <div className="upload__field__subtext">{UPLOAD.SIGNATURE_SUBTEXT}</div>
          </div>
          <div className="upload__template">
            <NitroFileUpload
              ref={fileUploadRef}
              onFileClear={handleClear}
              onFileSelect={handleUpload}
              accept={UPLOAD.ACCEPTED_FILE_TYPES}
              maxSize={UPLOAD.MAX_FILE_SIZE_BYTES}
              // onValidateError={handleError}
              onFilePreview={handlePreview}
              onUploadCancel={handleUploadCancel}
              defaultSubtitle={UPLOAD.SUB_TITLE}
              aria-label={props.data.fieldName}
              data-testid={props.data.fieldName}
              onValidate={handleValidate}
              file={file as File}
              status={status as UploadStatus}
              subtitle={subtitle}
              uploadZoneContent={<UploadContent />}
            />
            {displayedError && <InlineFeedBack message={displayedError} variant="error" />}
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default FileUpload;
