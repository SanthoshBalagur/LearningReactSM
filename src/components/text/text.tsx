import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { KeyWithAnyModel, StoreModel } from '../../model/common-model';
import './text.scss';
import { useSelector } from 'react-redux';
import { fieldError } from '../../utils/fieldLevelError';
import { FIELD_NAME } from '../../assets/lang/en/json/fieldName.json';
import {
  MOBILE_NUMBER_DEFAULT_ERROR,
  EMAIL_DEFAULT_ERROR,
} from '../../assets/lang/en/json/fieldNameErrors.json';
import { VALIDATION_MESSAGES } from '../../assets/lang/en/json/constants.json';

import { Input, MobileInput } from 'sc-nitro-ui-web';
import {
  ChinaRectangle,
  HongKongRectangle,
  IndiaRectangle,
  SingaporeRectangle,
  UKRectangle,
  USRectangle,
  VietnamRectangle,
} from 'sc-nitro-icons';
import MOBILE_REGIONS_JSON from '../../assets/lang/en/json/mobileRegions.json';

const {
  MOBILE_REGIONS: MOBILE_REGIONS_DATA,
  CURRENCY: CURRENCY_REGIONS_DATA,
  COUNTRY_FLAG_MAP: COUNTRY_FLAG_MAP_DATA,
} = MOBILE_REGIONS_JSON;

const CURRENCY_REGIONS: RegionOption[] = CURRENCY_REGIONS_DATA.map((item) => ({
  id: item.id,
  name: item.name,
  code: item.code,
}));
const DEFAULT_CURRENCY_REGION: RegionOption = CURRENCY_REGIONS[0];

type RegionOption = NonNullable<React.ComponentProps<typeof MobileInput>['regions']>[number];
type MobileRegionConfig = (typeof MOBILE_REGIONS_DATA)[number];
type MobileRegion = RegionOption & Omit<MobileRegionConfig, 'flag'> & { flag: React.ReactNode };

// ─── Field-level validators ───────────────────────────────────────────────────
const FIELD_VALIDATORS: Record<
  string,
  {
    inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
    type?: string;
    errorMessage: string;
  }
> = {
  mobileNo: {
    // IN mobile: numeric only, exactly 10 digits, must start with 6–9
    inputMode: 'numeric',
    type: 'tel',
    errorMessage: MOBILE_NUMBER_DEFAULT_ERROR,
  },
  cardHolderMobileNo: {
    // IN mobile: numeric only, exactly 10 digits, must start with 6–9
    inputMode: 'numeric',
    type: 'tel',
    errorMessage: MOBILE_NUMBER_DEFAULT_ERROR,
  },
  email: {
    type: 'email',
    errorMessage: EMAIL_DEFAULT_ERROR,
  },
};

// Maps flag component name strings (from JSON) to actual React elements
const FLAG_ICON_MAP: Record<string, React.ReactElement> = {
  [COUNTRY_FLAG_MAP_DATA['vn']]: <VietnamRectangle />,
  [COUNTRY_FLAG_MAP_DATA['sg']]: <SingaporeRectangle />,
  [COUNTRY_FLAG_MAP_DATA['hk']]: <HongKongRectangle />,
  [COUNTRY_FLAG_MAP_DATA['cn']]: <ChinaRectangle />,
  [COUNTRY_FLAG_MAP_DATA['gb']]: <UKRectangle />,
  [COUNTRY_FLAG_MAP_DATA['us']]: <USRectangle />,
  [COUNTRY_FLAG_MAP_DATA['in']]: <IndiaRectangle />,
};
// Transaction form data fields to exclude from submission
const TXN_FORMDATA_EXCLUDE_FIELDS = new Set<string>([
  FIELD_NAME.NUMBER_OF_DEPOSITS,
  FIELD_NAME.VALUE_OF_DEPOSITS,
  FIELD_NAME.NUMBER_OF_WITHDRAWALS,
  FIELD_NAME.VALUE_OF_WITHDRAWALS,
]);

// Static — defined once at module level, driven from mobileRegions.json
const MOBILE_REGIONS: MobileRegion[] = MOBILE_REGIONS_DATA.map((item) => ({
  ...item,
  flag: FLAG_ICON_MAP[item.flag],
}));

const DEFAULT_REGION: MobileRegion = MOBILE_REGIONS.find((country) => country.id === 'in') ??
  MOBILE_REGIONS[0] ?? {
  id: 'in',
  name: 'India',
  code: '+91',
  flag: <IndiaRectangle />,
};

/*
 * Parses regex configuration strings into executable RegExp objects.
 * Supports slash-delimited pattern formats with optional flags.
 */
const parseRegex = (pattern: string | null | undefined): RegExp | null => {
  if (!pattern) return null;
  const match = /^\/(.+)\/([gimsuy]*)$/.exec(pattern);
  if (match) return new RegExp(match[1], match[2]);
  return new RegExp(pattern);
};

interface TextProps {
  data: KeyWithAnyModel;
  handleCallback: (fieldProps: KeyWithAnyModel, value: string) => void;
  handleFieldDispatch: (fieldName: string, value: string) => void;
}

const Text = React.memo(({ data, handleCallback, handleFieldDispatch }: TextProps) => {
  const {
    fieldName,
    label_name: labelName,
    placeholder,
    minLength,
    maxLength,
    required = data.mandatory === 'Y',
    disabled = false,
    ariaLabel,
    ariaDescribedBy,
    regex: regexPattern,
  } = data;

  const fieldValidator = FIELD_VALIDATORS[fieldName as string];

  /*
   * Memoizes parsed regex to avoid rebuilding on every render.
   * Recomputed only when the configured regex string changes.
   */
  const regex = useMemo(
    () => parseRegex(regexPattern as string | null | undefined),
    [regexPattern]
  );

  /*
   * Determines whether this field should use standard text input or MobileInput behavior.
   * Handles normal fields and accordion-prefixed child fields uniformly, including
   * mobile-number and transaction amount cases that need region-aware formatting.
   */
  const baseFieldName = fieldName.includes('_')
    ? fieldName.substring(fieldName.lastIndexOf('_') + 1)
    : fieldName;

  const isMobileNumberField = fieldName === FIELD_NAME.MOBILE_NUMBER;
  const isCurrencyAmountField =
    baseFieldName === FIELD_NAME.VALUE_OF_DEPOSITS ||
    baseFieldName === FIELD_NAME.VALUE_OF_WITHDRAWALS;
  const isMobileInputField =
    isMobileNumberField || isCurrencyAmountField || fieldName === FIELD_NAME.CARD_HOLDER_MOBILE_NO;

  /*
   * Holds field value, disabled mode, validation message, and region selection.
   * These states drive text/mobile rendering and dispatch payload formatting.
   */
  const [value, setValue] = useState<string>('');
  const [fieldDisabled, setFieldDisabled] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [region, setRegion] = useState<RegionOption>(
    isCurrencyAmountField ? DEFAULT_CURRENCY_REGION : DEFAULT_REGION
  );

  const fieldErrorSelector = useSelector((state: StoreModel) => state.stages.error);
  const stagesSelector = useSelector((state: StoreModel) => state.stages.stages);

  /*
   * Hydrates input from staged applicant/company data.
   * Locks immutable fields and syncs callbacks for prefilled values.
   */
  useEffect(() => {
    setRegion(isCurrencyAmountField ? DEFAULT_CURRENCY_REGION : DEFAULT_REGION);
    if (stagesSelector) {
      const applicantDetails = stagesSelector['applicants'];
      if (applicantDetails) {
        const resolvedValue = String(
          applicantDetails?.[fieldName] ??
          applicantDetails?.company?.[fieldName] ??
          data?.value ??
          ''
        );
        setValue(resolvedValue);
        if (
          fieldName === 'cinNumber' ||
          fieldName === 'udyamAadharnNumber' ||
          fieldName === 'entityType'
        ) {
          setFieldDisabled(resolvedValue !== '');
          handleCallback(data, resolvedValue);
          handleFieldDispatch(fieldName, resolvedValue);
          setError('');
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stagesSelector, isCurrencyAmountField]);

  /*
   * Validates a field value against required, regex, and length rules.
   * Returns a user-facing message or empty string when valid.
   */
  const validate = useCallback(
    (val: string): string => {
      if (required && !val.trim()) return `${labelName} is required`;
      if (
        (baseFieldName === FIELD_NAME.NUMBER_OF_DEPOSITS ||
          baseFieldName === FIELD_NAME.NUMBER_OF_WITHDRAWALS ||
          baseFieldName === FIELD_NAME.VALUE_OF_DEPOSITS ||
          baseFieldName === FIELD_NAME.VALUE_OF_WITHDRAWALS) &&
        val &&
        !/^\d+$/.test(val)
      )
        return VALIDATION_MESSAGES.NUMBERS_ONLY;
      if (val && fieldValidator && regex && !regex.test(val)) return fieldValidator.errorMessage;
      if (minLength && val.length < minLength) {
        return VALIDATION_MESSAGES.MIN_LENGTH.replace('{minLength}', String(minLength));
      }
      if (maxLength && val.length > maxLength) {
        return VALIDATION_MESSAGES.MAX_LENGTH.replace('{maxLength}', String(maxLength));
      }
      return '';
    },
    [required, labelName, baseFieldName, fieldValidator, regex, minLength, maxLength]
  );

  /*
   * Updates selected mobile region.
   * Region code is used when dispatching mobile values.
   */
  const regionHandleChange = useCallback((newRegion: RegionOption) => {
    setRegion(newRegion);
  }, []);

  /*
   * Handles text/mobile input changes and applies formatting rules.
   * Dispatches normalized values to parent handlers when valid.
   */
  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      let val = event.target.value;
      // Strip non-numeric characters for mobile number field
      if (isMobileNumberField) {
        val = val.replace(/\D/g, '').slice(0, 10);
      }
      setValue(val);
      setError(validate(val));
      const isValid = !validate(val) && (!fieldValidator || !regex || regex.test(val));
      let dispatchVal = '';

      if (isValid) {
        if (isMobileNumberField || isCurrencyAmountField) {
          dispatchVal = region ? `${region.code}-${val}` : val; // Prepend region code if available
        } else {
          dispatchVal = val;
        }
      }

      handleCallback(data, dispatchVal);
      handleFieldDispatch(fieldName, dispatchVal);
    },
    [
      fieldName,
      validate,
      fieldValidator,
      regex,
      data,
      handleCallback,
      handleFieldDispatch,
      region,
      isMobileNumberField,
      isCurrencyAmountField,
    ]
  );

  /*
   * Re-dispatches mobile value when region changes.
   * Ensures stored number always includes selected country code.
   */
  useEffect(() => {
    if (displayValue && (isMobileNumberField || isCurrencyAmountField) && region) {
      const numericValue = isMobileNumberField
        ? displayValue.replace(/\D/g, '').slice(0, 10)
        : displayValue;
      const dispatchVal = region ? `${region.code}-${numericValue}` : numericValue;
      handleCallback(data, dispatchVal);
      handleFieldDispatch(fieldName, dispatchVal);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [region]);

  /*
   * Validates current value on blur events.
   * Surfaces deferred errors after the user leaves the field.
   */
  const handleBlur = useCallback(() => {
    setError(validate(value));
  }, [validate, value]);

  /*
   * Formats mobile display with spacing for readability.
   * Keeps non-mobile fields unchanged.
   */
  const displayValue = useMemo(() => {
    const hasHyphenatedRegionCode = value.startsWith(`${region.code}-`);
    const hasRegionCode = value.startsWith(region.code);
    let mobileNumber = value;

    if (hasHyphenatedRegionCode) {
      mobileNumber = value.slice(region.code.length + 1);
    } else if (hasRegionCode) {
      mobileNumber = value.slice(region.code.length);
    }

    if (isMobileNumberField && mobileNumber.length > 5) {
      return `${mobileNumber.slice(0, 5)} ${mobileNumber.slice(5)}`;
    }
    return mobileNumber;
  }, [isMobileNumberField, value, region.code]);

  /*
   * Syncs component error state with global field error flags.
   * Shows contextual missing-value message when stage validation fails.
   */
  useEffect(() => {
    if (fieldError(fieldErrorSelector, data)) {
      setError(`Please provide ${labelName}`);
    }
  }, [fieldErrorSelector, data, labelName]);

  const inputType = fieldValidator?.type ?? 'text';
  const inputMode = fieldValidator?.inputMode;
  const errorStatus = error.length > 0 ? 'error' : 'none';
  const ariaLabelVal = ariaLabel ?? labelName;
  const ariaDescribedByVal = ariaDescribedBy ?? `${fieldName}-error`;
  const isOtherDocumentsField =
    fieldName === FIELD_NAME.OTHER_DOCUMENTS ||
    fieldName.startsWith(FIELD_NAME.OTHER_DOCUMENTS + '_');
  const excludeFromFormData =
    TXN_FORMDATA_EXCLUDE_FIELDS.has(baseFieldName) ||
    isOtherDocumentsField ||
    data.excludeFromFormData;

  const formNameProps = excludeFromFormData ? {} : { name: fieldName };

  return (
    <div className="text">
      <label htmlFor={fieldName}>{labelName}</label>
      <div className="text__input-wrapper">
        <div className="text__input-inner">
          {isMobileInputField ? (
            <MobileInput
              type={inputType}
              id={fieldName}
              {...formNameProps}
              onChange={handleChange}
              onRegionChange={regionHandleChange}
              onBlur={handleBlur}
              placeholder={placeholder}
              regions={isCurrencyAmountField ? CURRENCY_REGIONS : MOBILE_REGIONS}
              selectedRegionId={region.id}
              value={displayValue}
              disabled={disabled}
              status={errorStatus}
              errMessage={error}
              minLength={minLength}
              maxLength={maxLength}
              required={required}
              inputMode={inputMode}
              aria-label={ariaLabelVal}
              aria-describedby={ariaDescribedByVal}
              aria-required={required}
              aria-invalid={!!error}
              aria-disabled={disabled}
            />
          ) : (
            <Input
              type={inputType}
              id={fieldName}
              {...formNameProps}
              value={displayValue}
              placeholder={placeholder}
              minLength={minLength}
              maxLength={maxLength}
              required={required}
              disabled={disabled || fieldDisabled}
              inputMode={inputMode}
              aria-label={ariaLabelVal}
              aria-describedby={ariaDescribedByVal}
              aria-required={required}
              aria-invalid={!!error}
              aria-disabled={disabled}
              onChange={handleChange}
              onBlur={handleBlur}
              readOnly={disabled}
              autoComplete="off"
              status={errorStatus}
              errMessage={error}
              showCharacterCount={fieldName === FIELD_NAME.DEBIT_CARD_NAME}
            />
          )}
        </div>
      </div>
    </div>
  );
});

Text.displayName = 'Text';

export default Text;
