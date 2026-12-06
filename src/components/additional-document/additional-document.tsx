import React, { useEffect, useMemo, useRef, useState } from 'react';
import Selection from '../selection/selection';
import DocumentUpload from '../document-upload/document-upload';
import APP_CONSTANTS from '../../assets/lang/en/json/constants.json';
import Text from '../text/text';
import './additional-document.scss';
import { useDispatch, useSelector } from 'react-redux';
import type { KeyWithAnyModel, StoreModel } from '../../model/common-model';
import { getlabelData } from '../../utils/fetchLabelData';
import { manipulateState } from '../../store/file-slice';
import { stagesAction } from '../../store/stage-sclice';

interface Props {
  data: KeyWithAnyModel & { fieldName: string; label_name?: string };
  handleCallback?: (field: KeyWithAnyModel, value: string | number) => void;
  handleFieldDispatch?: (fieldName: string, value: string | number | KeyWithAnyModel[]) => void;
}

type UploadedDocument = {
  extension: string;
  file64: string;
  filename: string;
  size: number;
};

type RowState = {
  id: number;
  docName: string;
  uploadedDoc: UploadedDocument | null;
  otherDocumentName?: string;
};

const EMPTY_ROW = (id: number): RowState => ({
  id,
  docName: '',
  uploadedDoc: null,
  otherDocumentName: '',
});

const getDocumentValues = (rows: RowState[]) =>
  rows
    .filter((row) => row.docName)
    .map((row) => {
      const document = { ...row.uploadedDoc, docName: row.docName };
      if (row.docName === APP_CONSTANTS.ADDITIONAL_DOCUMENT.OTHER_DOCUMENT_TYPE_CODE) {
        return { ...document, otherdocName: (row.otherDocumentName ?? '').trim() };
      }
      return document;
    });

/**
 * Renders dynamic additional-document rows with:
 * per-row dropdown, upload, and optional "other document name" input.
 */
const AdditionalDocument = React.memo(({ data, handleCallback, handleFieldDispatch }: Props) => {
  const dispatch = useDispatch();
  const currentStage = useSelector((state: StoreModel) => state.stages.currentStage);
  const formsSelector = useSelector((state: StoreModel) => state.stages.forms);
  const files = useSelector((state: StoreModel) => state.files);
  const mandatoryFields = useSelector((state: StoreModel) => state.stages.mandatoryFields);
  const fieldErrors = useSelector((state: StoreModel) => state.stages.error);
  const submittedDetails = useSelector(
    (state: StoreModel) => state.stages.userInput?.applicants?.[data.fieldName]
  );
  const { ADDITIONAL_DOCUMENT, NUMBERS } = APP_CONSTANTS;
  const OTHER_DOCUMENT_TYPE_CODE = ADDITIONAL_DOCUMENT.OTHER_DOCUMENT_TYPE_CODE;
  const OTHER_DOCUMENT_ROW_PREFIX = ADDITIONAL_DOCUMENT.OTHER_DOCUMENTS_ROW_PREFIX;
  const OTHER_DOCUMENTS_FIELD = ADDITIONAL_DOCUMENT.OTHER_DOCUMENTS_FIELD;
  const ROW_SEPARATOR = ADDITIONAL_DOCUMENT.ROW_SEPARATOR;
  const ADD_DOCUMENT_BUTTON_LABEL = ADDITIONAL_DOCUMENT.ADD_BUTTON_TEXT;

  const savedRows = useSelector(
    (state: StoreModel) =>
      state.files?.[data.fieldName]?.additionalDocumentRows as RowState[] | undefined
  );
  const [rows, setRows] = useState<RowState[]>(() =>
    savedRows?.length ? savedRows : [EMPTY_ROW(NUMBERS.ONE)]
  );
  const nextRowIdRef = useRef(Math.max(...rows.map((row) => row.id)) + NUMBERS.ONE);
  const [newRowErrors, setNewRowErrors] = useState(() => new Map<number, unknown>());
  const isValidationRegistered = mandatoryFields?.includes(data.fieldName) ?? false;

  useEffect(() => {
    dispatch(manipulateState({ fieldName: data.fieldName, additionalDocumentRows: rows }));
  }, [data.fieldName, dispatch, rows]);

  const otherDocumentFieldTemplate = useMemo(() => {
    const fields = (formsSelector?.[currentStage] || []).filter(
      (field: KeyWithAnyModel) => field?.fieldName === OTHER_DOCUMENTS_FIELD
    );
    return {
      ...(getlabelData(fields, currentStage)[0] || { fieldName: OTHER_DOCUMENTS_FIELD }),
      mandatory: APP_CONSTANTS.Y_N_VALUES.Y,
      excludeFromFormData: true,
    };
  }, [OTHER_DOCUMENTS_FIELD, formsSelector, currentStage]);

  useEffect(() => {
    if (!isValidationRegistered) {
      dispatch(stagesAction.getMandatoryFields([data.fieldName]));
    }
  }, [data.fieldName, dispatch, mandatoryFields, isValidationRegistered]);

  useEffect(() => {
    if (!isValidationRegistered) return;
    const complete = rows.every((row, index) => {
      if (!row.docName) return index === NUMBERS.ZERO;
      const upload = files?.[`${data.fieldName}_row_${row.id}`];
      if (!row.uploadedDoc) return false;
      if (
        upload?.status !== APP_CONSTANTS.FILE_UPLOAD.STATUS.SUCCESS &&
        upload?.status !== APP_CONSTANTS.UPLOAD.UPLOAD_STATUS.PREVIEW
      )
        return false;
      return row.docName !== OTHER_DOCUMENT_TYPE_CODE || Boolean(row.otherDocumentName?.trim());
    });
    const value = complete ? getDocumentValues(rows) : '';
    if (JSON.stringify(submittedDetails) !== JSON.stringify(value)) {
      handleCallback?.(data, complete ? JSON.stringify(value) : '');
      handleFieldDispatch?.(data.fieldName, value);
    }
  }, [
    rows,
    files,
    submittedDetails,
    data,
    handleCallback,
    handleFieldDispatch,
    isValidationRegistered,
    OTHER_DOCUMENT_TYPE_CODE,
    NUMBERS.ZERO,
  ]);

  const updateRows = (updater: (currentRows: RowState[]) => RowState[]) => {
    setRows((currentRows) => updater(currentRows));
  };

  const onDocumentTypeChange = (rowId: number, selectedDocType: string) => {
    updateRows((currentRows) =>
      currentRows.map((row) =>
        row.id === rowId
          ? {
              ...row,
              docName: selectedDocType,
              ...(selectedDocType !== OTHER_DOCUMENT_TYPE_CODE ? { otherDocumentName: '' } : {}),
            }
          : row
      )
    );
  };

  /**
   * Handles document upload callback per row and stores file metadata.
   */
  const onDocumentChange = (rowId: number, document: UploadedDocument) => {
    updateRows((currentRows) =>
      currentRows.map((row) => (row.id === rowId ? { ...row, uploadedDoc: document } : row))
    );
  };

  /**
   * Updates row-level "other document name".
   */
  const onOtherDocumentNameChange = (rowId: number, value: string) => {
    updateRows((currentRows) =>
      currentRows.map((row) => (row.id === rowId ? { ...row, otherDocumentName: value } : row))
    );
  };

  /**
   * Clears the uploaded document from a row.
   */
  const onRemoveDocument = (rowId: number) => {
    updateRows((currentRows) =>
      currentRows.map((row) => (row.id === rowId ? { ...row, uploadedDoc: null } : row))
    );
  };

  const onRemoveRow = (rowId: number) => {
    updateRows((currentRows) =>
      currentRows.filter((row, index) => index === NUMBERS.ZERO || row.id !== rowId)
    );
  };

  /**
   * Appends a new empty additional-document row.
   */
  const onAddDocument = () => {
    const nextId = nextRowIdRef.current++;
    setNewRowErrors((current) => new Map(current).set(nextId, fieldErrors));
    setRows((previousRows) => [...previousRows, EMPTY_ROW(nextId)]);
  };

  const suppressRequiredError = (rowId: number) =>
    newRowErrors.has(rowId) && newRowErrors.get(rowId) === fieldErrors;

  return (
    <div className="additional-document">
      {!!data.label_name && <div className="additional-document__label">{data.label_name}</div>}

      {rows.map((row, index) => (
        <React.Fragment key={`${data.fieldName}_${row.id}`}>
          <div className="selection-with-document-upload">
            <div className="selection-with-document-upload__left">
              <Selection
                data={{
                  ...data,
                  fieldName: `${data.fieldName}${ROW_SEPARATOR}${row.id}`,
                  value: row.docName,
                  mandatory:
                    index > NUMBERS.ZERO || row.docName
                      ? APP_CONSTANTS.Y_N_VALUES.Y
                      : APP_CONSTANTS.Y_N_VALUES.N,
                }}
                excludeFromFormData
                errorFieldName={
                  suppressRequiredError(row.id)
                    ? `${data.fieldName}${ROW_SEPARATOR}${row.id}`
                    : data.fieldName
                }
                handleCallback={(_, value) => onDocumentTypeChange(row.id, String(value))}
                handleFieldDispatch={() => {}}
              />
              {row.docName === OTHER_DOCUMENT_TYPE_CODE && (
                <div className="additional-document__other-document-row">
                  <Text
                    data={{
                      ...otherDocumentFieldTemplate,
                      fieldName: `${OTHER_DOCUMENT_ROW_PREFIX}${row.id}`,
                      errorFieldName: data.fieldName,
                      value: row.otherDocumentName ?? '',
                    }}
                    handleCallback={() => {}}
                    handleFieldDispatch={(_, value) =>
                      onOtherDocumentNameChange(row.id, String(value))
                    }
                  />
                </div>
              )}
            </div>

            <div className="selection-with-document-upload__right">
              <DocumentUpload
                data={{
                  ...data,
                  docName: row.docName,
                  mandatory:
                    index > NUMBERS.ZERO || row.docName
                      ? APP_CONSTANTS.Y_N_VALUES.Y
                      : APP_CONSTANTS.Y_N_VALUES.N,
                  otherdocName:
                    row.docName === OTHER_DOCUMENT_TYPE_CODE
                      ? (row.otherDocumentName?.trim() ?? '')
                      : '',
                }}
                onDocumentChange={(document: UploadedDocument) =>
                  onDocumentChange(row.id, document)
                }
                onRemove={() => onRemoveDocument(row.id)}
                onRemoveRow={() => onRemoveRow(row.id)}
                hideRemove={index === NUMBERS.ZERO}
                suppressRequiredError={suppressRequiredError(row.id)}
                instanceId={`row_${row.id}`}
              />
            </div>
          </div>
        </React.Fragment>
      ))}

      <button type="button" className="additional-document__add-btn" onClick={onAddDocument}>
        {ADD_DOCUMENT_BUTTON_LABEL}
      </button>
    </div>
  );
});

AdditionalDocument.displayName = 'AdditionalDocument';

export default AdditionalDocument;
