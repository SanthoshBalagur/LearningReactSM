import { memo, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import type { KeyWithAnyModel, LovInputValModel, StoreModel } from '../../model/common-model';
import './display.scss';
import {
  CARD_HOLDER_TEXT,
  DISPLAY_TEXT,
  JS_TYPES,
  NUMBERS,
  READ_MORE_PREVIEW_MAX_LENGTH,
  STAGES,
  STORE_KEY,
  TNC_VALUES,
} from '../../assets/lang/en/json/constants.json';
import { FIELD_NAME } from '../../assets/lang/en/json/fieldName.json';
import { COUNTRY_CODE } from '../../assets/lang/en/json/mobileRegions.json';
import Pdfviewer from '../pdf-preview/pdf-preview';
import ReviewDetails, { type ReviewDetailRow } from './review-details';

interface DisplayFieldConfig extends KeyWithAnyModel {
  fieldName: string;
  label_name: string;
  lov_field_name?: string;
  info_label_name?: string;
  read_more?: string[];
  fields?: Record<string, { label_name: string; lov_field_name?: string }>;
}

interface DisplayProps {
  data: DisplayFieldConfig;
}

type NestedPrimaryIndustryLov = LovInputValModel & {
  nestedFields?: NestedPrimaryIndustryLov[];
};

const findLovOptionByCode = (
  items: NestedPrimaryIndustryLov[],
  codeValue: string
): NestedPrimaryIndustryLov | undefined => {
  for (const item of items) {
    if (item.codeValue === codeValue) {
      return item;
    }

    if (Array.isArray(item.nestedFields) && item.nestedFields.length > NUMBERS.ZERO) {
      const nestedMatch = findLovOptionByCode(item.nestedFields, codeValue);
      if (nestedMatch) {
        return nestedMatch;
      }
    }
  }

  return undefined;
};

const findFieldValue = (value: unknown, fieldName: string): unknown => {
  if (!value || typeof value !== JS_TYPES.OBJECT || Array.isArray(value)) {
    return undefined;
  }

  const record = value as Record<string, unknown>;
  if (fieldName in record) {
    return record[fieldName];
  }

  for (const nestedValue of Object.values(record)) {
    const fieldValue = findFieldValue(nestedValue, fieldName);
    if (fieldValue !== undefined) {
      return fieldValue;
    }
  }

  return undefined;
};

// Address uses a JSON string in the stakeholder form; derive review-only lines.
const getAddressLines = (value: unknown): string[] => {
  let address = value;
  if (typeof value === JS_TYPES.STRING) {
    try {
      address = JSON.parse(value as string);
    } catch {
      return value ? [value as string] : [];
    }
  }
  if (!address || typeof address !== JS_TYPES.OBJECT || Array.isArray(address)) return [];

  const { street, city, state, zip, country } = address as Record<string, unknown>;
  return [street, city, state, zip, country].filter(
    (line): line is string => typeof line === JS_TYPES.STRING && (line as string).trim() !== ''
  );
};

const Display = ({ data }: DisplayProps) => {
  const [detailsExpanded, setDetailsExpanded] = useState(false);
  const stageSelector = useSelector((state: StoreModel) => state.stages.stages);
  const lovSelector = useSelector((state: StoreModel) => state.lov.lov);
  const uploadedFile = useSelector((state: StoreModel) => state.files?.[data.fieldName]);
  const currentStages = useSelector((state: StoreModel) => state.stages.currentStage);
  const {
    fieldName,
    label_name: labelName,
    lov_field_name,
    fields,
    info_label_name,
    read_more,
  } = data;
  const stagedValue =
    findFieldValue(stageSelector?.applicants?.[currentStages], fieldName) ??
    findFieldValue(stageSelector?.applicants, fieldName) ??
    stageSelector?.[STORE_KEY.QUESTIONNAIRE]?.[fieldName];

  let displayValue = '';
  if (fieldName === FIELD_NAME.TC_ACCEPTANCE) {
    if (stagedValue === TNC_VALUES.ACCEPTED_VALUE) {
      displayValue = DISPLAY_TEXT.YES;
    }
  } else if (fieldName === FIELD_NAME.TYPE_OF_ACCOUNT) {
    displayValue = String(stagedValue ?? '')
      .split(',')
      .map(
        (code) =>
          findLovOptionByCode(lovSelector?.[FIELD_NAME.TYPE_OF_ACCOUNT] ?? [], code.trim())
            ?.codeDesc.split('\n')
            .at(NUMBERS.ZERO)
            ?.trim() ?? code
      )
      .join(', ');
  } else {
    displayValue =
      findLovOptionByCode(lovSelector?.[lov_field_name ?? ''] ?? [], String(stagedValue ?? ''))
        ?.codeDesc ??
      stagedValue ??
      '';
  }
  /* Sub-field label config, hoisted so it isn't rebuilt on every row render */
  const fieldEntries = useMemo(() => Object.entries(fields ?? {}), [fields]);

  const isTransaction = fieldName === FIELD_NAME.TRANSACTION_DETAILS;
  const isDirector = fieldName === FIELD_NAME.DIRECTOR_DETAILS;
  const isCardHolder = fieldName === FIELD_NAME.CARD_HOLDER_DETAILS;

  const reviewRows = useMemo<ReviewDetailRow[]>(() => {
    if (isCardHolder || isTransaction) {
      const records: KeyWithAnyModel[] = Array.isArray(stagedValue) ? stagedValue : [];
      return records.map((record, index) =>
        isCardHolder
          ? {
              key: index,
              heading: `${CARD_HOLDER_TEXT.HOLDER_LABEL} ${index + NUMBERS.ONE}`,
              record: {
                ...record,
                [FIELD_NAME.CARD_HOLDER_MOBILE_NO]:
                  record.countryCode &&
                  record.mobileNo &&
                  !record.mobileNo.includes(COUNTRY_CODE.HYPHEN)
                    ? `${record.countryCode}${COUNTRY_CODE.HYPHEN}${record.mobileNo}`
                    : record.mobileNo,
              },
            }
          : { key: record.modeOfTransaction ?? index, heading: record.modeOfTransaction, record }
      );
    }
    if (!isDirector) return [];
    const stakeholders = stageSelector?.applicants?.[STAGES.IDENTIFY_APPLICANT] ?? {};
    return Object.entries(stakeholders as Record<string, KeyWithAnyModel>)
      .filter(([key, record]) => /^applicant_\d+$/.test(key) && record?.[FIELD_NAME.NAME])
      .sort(
        ([first], [second]) =>
          Number(first.split('_')[NUMBERS.ONE]) - Number(second.split('_')[NUMBERS.ONE])
      )
      .map(([key, record]) => ({
        key,
        heading: record[FIELD_NAME.NAME],
        record: {
          ...record,
          [FIELD_NAME.RESIDENTIAL_ADDRESS]: getAddressLines(record[FIELD_NAME.RESIDENTIAL_ADDRESS]),
        },
      }));
  }, [isTransaction, isDirector, isCardHolder, stagedValue, stageSelector]);

  const visibleStatements =
    (detailsExpanded ? read_more : read_more?.slice(NUMBERS.ZERO, NUMBERS.ONE)) ?? [];

  const renderFieldRows = (record: KeyWithAnyModel) =>
    fieldEntries.map(([name, config]) => {
      const value = record[name];
      if (!value) return null;

      const description = findLovOptionByCode(
        lovSelector?.[config.lov_field_name ?? ''] ?? [],
        String(value ?? '')
      )?.codeDesc;

      return (
        <div className="display-container" key={name}>
          <div className="label">{config.label_name}</div>
          <div className="value">
            {name === FIELD_NAME.RESIDENTIAL_ADDRESS && Array.isArray(value)
              ? value.map((line, index) => <div key={index}>{line}</div>)
              : (description ?? value)}
          </div>
        </div>
      );
    });

  if (isTransaction || isDirector || isCardHolder) {
    return (
      <ReviewDetails
        rows={reviewRows}
        className={isTransaction ? 'transaction-details' : 'director-details'}
        renderFields={renderFieldRows}
      />
    );
  }

  // Uploaded documents (e.g. signature specimen) are shown inline as an image/PDF instead of text
  if (uploadedFile?.base64File) {
    return (
      <div className="display-container">
        <div className="label">{labelName}</div>
        <div className="document__preview">
          {uploadedFile.fileType?.toString().startsWith('image/') ? (
            <img alt={uploadedFile.fileName as string} src={uploadedFile.base64File} />
          ) : (
            <Pdfviewer data={uploadedFile.base64File} />
          )}
        </div>
      </div>
    );
  }
  return (
    <>
      {displayValue && (
        <div className="display-container">
          <div className="label">
            {labelName}
            {info_label_name && <div className="display-sublabel">{info_label_name}</div>}
            {visibleStatements.length > NUMBERS.ZERO && (
              <ul className="display-statements">
                {visibleStatements.map((statement, index) => (
                  <li key={statement}>
                    {detailsExpanded
                      ? statement
                      : `${statement.slice(NUMBERS.ZERO, READ_MORE_PREVIEW_MAX_LENGTH).replace(/\s+\S*$/, '')}...`}
                    {index === visibleStatements.length - NUMBERS.ONE && (
                      <button
                        type="button"
                        className={detailsExpanded ? 'read-less' : undefined}
                        aria-expanded={detailsExpanded}
                        onClick={() => setDetailsExpanded(!detailsExpanded)}
                      >
                        {detailsExpanded ? DISPLAY_TEXT.READ_LESS : DISPLAY_TEXT.READ_MORE}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="value">{displayValue}</div>
        </div>
      )}
    </>
  );
};

export default memo(Display);
