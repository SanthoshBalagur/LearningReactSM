import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useSelector } from 'react-redux';
import type { StoreModel } from '../../model/common-model';
import { getlabelData } from '../../utils/fetchLabelData';
import FIELD_NAME_JSON from '../../assets/lang/en/json/fieldName.json';
import { Y_N_VALUES } from '../../assets/lang/en/json/constants.json';
import type {
  AccordionProps,
  LovOption,
  AccordionStageField,
  StructuredRow,
} from './accordion.types';

const { FIELD_NAME } = FIELD_NAME_JSON;
const CHILD_FIELDS = [
  FIELD_NAME.NUMBER_OF_DEPOSITS,
  FIELD_NAME.VALUE_OF_DEPOSITS,
  FIELD_NAME.NUMBER_OF_WITHDRAWALS,
  FIELD_NAME.VALUE_OF_WITHDRAWALS,
];
const childFieldNames = new Set<string>(CHILD_FIELDS);
/**
 * Checks whether all required transaction fields contain nonblank values.
 * @param row - Transaction row to validate, if available.
 * @returns Whether every required field is populated; zero counts as populated.
 */
const isRowComplete = (row?: StructuredRow): boolean =>
  !!row && CHILD_FIELDS.every((field) => row[field] != null && String(row[field]).trim() !== '');

/**
 * Manages transaction accordion rows, field metadata, and completion dispatches.
 * Restores persisted values and expands incomplete rows when dependencies change.
 * @param props - Accordion field configuration and parent update handlers.
 * @param props.data - Field metadata identifying the accordion and its LOV source.
 * @param props.handleCallback - Receives serialized complete rows or an empty string.
 * @param props.handleFieldDispatch - Receives restored or complete rows, or an empty array.
 * @returns The container ref, LOV options, child fields, mutable rows, and update handler.
 */
export function useAccordion({ data, handleCallback, handleFieldDispatch }: AccordionProps) {
  const { fieldName, lov_field_name } = data;
  const accordionRef = useRef<HTMLDivElement>(null);
  const { lov } = useSelector((state: StoreModel) => state.lov);
  const {
    forms,
    currentStage,
    stages,
    error: errors,
  } = useSelector((state: StoreModel) => state.stages);
  const persistedRows = stages?.applicants?.[fieldName];
  const rows = useRef<Record<string, StructuredRow>>(
    Array.isArray(persistedRows)
      ? Object.fromEntries(persistedRows.map((row) => [row.modeOfTransaction, row]))
      : {}
  );
  const restoredRows = useRef<{ fieldName: string; value: unknown } | null>(null);

  /**
   * Restores persisted rows or initializes optional details with an empty array.
   */
  useEffect(() => {
    if (
      restoredRows.current?.fieldName === fieldName &&
      restoredRows.current?.value === persistedRows
    )
      return;
    restoredRows.current = { fieldName, value: persistedRows };
    if (Array.isArray(persistedRows) && persistedRows.length) {
      handleCallback(data, JSON.stringify(persistedRows));
      handleFieldDispatch(fieldName, persistedRows);
    } else if (data.mandatory === Y_N_VALUES.N) {
      handleCallback(data, '');
      handleFieldDispatch(fieldName, []);
    }
  }, [persistedRows, data, fieldName, handleCallback, handleFieldDispatch]);

  /**
   * Resolves the configured LOV source to an array of transaction options.
   * @returns Available options, or an empty array when the source is not an array.
   */
  const lovOptions = useMemo<LovOption[]>(() => {
    const options = lov_field_name ? lov?.[lov_field_name] : [];
    return Array.isArray(options) ? options : [];
  }, [lov, lov_field_name]);

  /**
   * Selects required transaction fields from the current stage and applies labels.
   * @returns Labeled child fields, or an empty array when stage fields are unavailable.
   */
  const childFields = useMemo<AccordionStageField[]>(() => {
    const stageFields = forms?.[currentStage];
    if (!currentStage || !Array.isArray(stageFields) || !stageFields.length) return [];
    return getlabelData(
      stageFields.filter((field) => childFieldNames.has(field?.fieldName)),
      currentStage
    ) as AccordionStageField[];
  }, [forms, currentStage]);

  /**
   * Opens collapsed headers for incomplete transaction rows when dependencies change.
   */
  useEffect(() => {
    if (data.mandatory === Y_N_VALUES.N) return;

    const headers = accordionRef.current?.querySelectorAll<HTMLButtonElement>(
      ':scope > [role="list"] > [role="listitem"] > button[aria-expanded][aria-controls]'
    );
    lovOptions.forEach((option, index) => {
      const header = headers?.[index];
      if (
        !isRowComplete(rows.current[option.codeValue]) &&
        header?.getAttribute('aria-expanded') === 'false'
      ) {
        header.click();
      }
    });
  }, [errors, fieldName, lovOptions, data.mandatory]);

  /**
   * Updates one transaction field while preserving sibling values.
   * Dispatches rows only when every LOV option is complete; otherwise stores an
   * empty array and reports an empty validation value, retaining partial rows locally.
   * @param optionCode - Transaction option code identifying the row to update.
   * @param childField - Child field name receiving the value.
   * @param value - Updated child field value.
   */
  const onChildDispatch = useCallback(
    (optionCode: string, childField: string, value: string | number) => {
      rows.current[optionCode] = {
        modeOfTransaction: optionCode,
        ...Object.fromEntries(
          CHILD_FIELDS.map((field) => [field, rows.current[optionCode]?.[field] ?? ''])
        ),
        [childField]: value,
      };
      const payload = Object.values(rows.current);
      const complete = lovOptions.every((option) => isRowComplete(rows.current[option.codeValue]));
      handleFieldDispatch(fieldName, complete ? payload : []);
      handleCallback(data, complete ? JSON.stringify(payload) : '');
    },
    [data, fieldName, handleCallback, handleFieldDispatch, lovOptions]
  );

  return { accordionRef, lovOptions, childFields, rows, onChildDispatch };
}
