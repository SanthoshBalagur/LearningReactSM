import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { KeyWithAnyModel, LovInputValModel, StoreModel } from '../../model/common-model';
import './text.scss';
import { useSelector } from 'react-redux';
import { fieldError } from '../../utils/fieldLevelError';
import { FIELD_NAME } from '../../assets/lang/en/json/fieldName.json';
import {
  MOBILE_NUMBER_DEFAULT_ERROR,
  EMAIL_DEFAULT_ERROR,
  CARD_HOLDER_NAME_ERROR,
  OTHER_PURPOSE_OF_ACCOUNT_REQUIRED,
} from '../../assets/lang/en/json/fieldNameErrors.json';
import {
  CARD_HOLDER_TEXT,
  VALIDATION_MESSAGES,
  STAGES,
} from '../../assets/lang/en/json/constants.json';
import { COUNTRY_CODE } from '../../assets/lang/en/json/mobileRegions.json';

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
import { fieldNameFormat, getUrl } from '../../utils/common';
import { STORE_KEY } from '../../assets/lang/en/json/constants.json';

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
  profileMobileNo: {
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
  profileEmail: {
    type: 'email',
    errorMessage: EMAIL_DEFAULT_ERROR,
  },
};

const CARD_HOLDER_NAME_VALIDATOR = { errorMessage: CARD_HOLDER_NAME_ERROR };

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
const CARD_HOLDER_FIELDS = new Set<string>([
  FIELD_NAME.CARD_HOLDER_NAME,
  FIELD_NAME.CARD_HOLDER_MOBILE_NO,
]);

const NUMERIC_ONLY_FIELDS = new Set<string>([
  FIELD_NAME.NUMBER_OF_DEPOSITS,
  FIELD_NAME.VALUE_OF_DEPOSITS,
  FIELD_NAME.NUMBER_OF_WITHDRAWALS,
  FIELD_NAME.VALUE_OF_WITHDRAWALS,
  FIELD_NAME.AVG_BALANCE_AMOUNT,
  FIELD_NAME.EST_SALES_TURNOVER,
]);

const PRESERVED_LOCKED_FIELDS = new Set<string>([
  FIELD_NAME.PAN_NUMBER,
  FIELD_NAME.ENTITY_TYPE,
  FIELD_NAME.CIN_NUMBER,
  FIELD_NAME.UDYAM_REGISTRATION_NUMBER,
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
  handleCallback?: (fieldProps: KeyWithAnyModel, value: string) => void;
  handleFieldDispatch?: (fieldName: string, value: string) => void;
  userSelection?: (field: string, res: string) => void;
  activeDirector?: LovInputValModel;
}

const Text = React.memo(
  ({ data, handleCallback, handleFieldDispatch, userSelection, activeDirector }: TextProps) => {
    const {
      fieldName,
      label_name: labelName,
      placeholder,
      minLength,
      maxLength,
      required = data.mandatory === 'Y',
      disabled = data.editable ?? false,
      ariaLabel,
      ariaDescribedBy,
      regex: regexPattern,
      info_label_name,
    } = data;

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
    const isSupplementaryCardholderField =
      fieldName.startsWith(CARD_HOLDER_TEXT.SUPPLEMENTARY_FIELD_PREFIX) &&
      CARD_HOLDER_FIELDS.has(baseFieldName);
    const isCardholderField = isSupplementaryCardholderField;
    const fieldValidator: (typeof FIELD_VALIDATORS)[string] | undefined =
      isSupplementaryCardholderField && baseFieldName === FIELD_NAME.CARD_HOLDER_NAME
        ? CARD_HOLDER_NAME_VALIDATOR
        : (FIELD_VALIDATORS[fieldName as string] ??
          (isSupplementaryCardholderField ? FIELD_VALIDATORS[baseFieldName] : undefined));

    const isMobileNumberField =
      fieldName === FIELD_NAME.MOBILE_NUMBER ||
      fieldName === FIELD_NAME.PROFILE_MOBILE_NO ||
      baseFieldName === FIELD_NAME.CARD_HOLDER_MOBILE_NO;
    const isCurrencyAmountField =
      baseFieldName === FIELD_NAME.VALUE_OF_DEPOSITS ||
      baseFieldName === FIELD_NAME.VALUE_OF_WITHDRAWALS;
    const isNumericOnlyField = NUMERIC_ONLY_FIELDS.has(baseFieldName);
    const isMobileInputField = isMobileNumberField || isCurrencyAmountField;

    /*
     * Look up the parent accordion field's error flag instead of our own, since
     * only the parent fieldName ever lands in the stage error map.
     */
    const isAccordionChildField = TXN_FORMDATA_EXCLUDE_FIELDS.has(baseFieldName);
    const errorLookupFieldName = isSupplementaryCardholderField
      ? FIELD_NAME.CARD_HOLDER_DETAILS
      : isAccordionChildField
        ? FIELD_NAME.TRANSACTION_DETAILS
        : (data.errorFieldName ?? fieldName);

    /*
     * Holds field value, disabled mode, validation message, and region selection.
     * These states drive text/mobile rendering and dispatch payload formatting.
     */
    const [value, setValue] = useState<string>(() => {
      const savedValue = String(data.value ?? '');
      return isMobileNumberField
        ? (savedValue.split(COUNTRY_CODE.HYPHEN).at(-1) ?? '')
        : savedValue;
    });
    const [fieldDisabled, setFieldDisabled] = useState<boolean>(false);
    const [error, setError] = useState<string>('');

    const getInitialRegionFromValue = (): MobileRegion => {
      if (isMobileNumberField) {
        let mobileFlag = COUNTRY_CODE.PLUSE_NINE_ONE;
        const applicantStore = getUrl?.getStages();
        if (
          applicantStore?.currentStage === STAGES.IDENTIFY_APPLICANT &&
          applicantStore.applicantFormValues?.length
        ) {
          const fIndex = applicantStore.applicantFormValues.findIndex(
            (item: KeyWithAnyModel) => item.applicantNo === activeDirector?.applicantNo
          );
          if (fIndex > -1) {
            const countryCode =
              applicantStore.applicantFormValues[fIndex]?.[
              fieldNameFormat(FIELD_NAME.COUNTRY_CODE)
              ];
            if (typeof countryCode === 'string') mobileFlag = countryCode;
          }
        } else if (applicantStore?.currentStage === STAGES.CONTACT) {
          const countryCode =
            applicantStore.stages?.[STORE_KEY.APPLICANTS]?.[applicantStore.currentStage]?.[
            FIELD_NAME.COUNTRY_CODE
            ];
          if (typeof countryCode === 'string') mobileFlag = countryCode;
        }

        return MOBILE_REGIONS.find((item) => item.code === mobileFlag) ?? DEFAULT_REGION;
      }
      return DEFAULT_REGION;
    };
    const initialRegion = isCurrencyAmountField
      ? DEFAULT_CURRENCY_REGION
      : getInitialRegionFromValue();
    const [region, setRegion] = useState<RegionOption>(initialRegion);

    const fieldErrorSelector = useSelector((state: StoreModel) => state.stages.error);
    // New rows ignore stale submit errors until the next Continue attempt.
    const [fieldErrorsOnMount] = useState(fieldErrorSelector);
    const stagesSelector = useSelector((state: StoreModel) => state.stages.stages);
    const applicantFormValuesSelector = useSelector(
      (state: StoreModel) => state.stages.applicantFormValues
    );
    const currentStages = useSelector((state: StoreModel) => state.stages.currentStage);

    /*
     * Hydrates input from staged applicant/company data.
     * Locks immutable fields and syncs callbacks for prefilled values.
     */
    useEffect(() => {
      if (stagesSelector) {
        const applicantDetails = stagesSelector[STORE_KEY.APPLICANTS]?.[currentStages];
        const questionnaireDetails = stagesSelector[STORE_KEY.QUESTIONNAIRE];
        // if (applicantDetails) {
        const resolvedValue = () => {
          return String(
            questionnaireDetails?.[fieldName] ??
            applicantDetails?.[fieldName] ??
            applicantDetails?.company?.[fieldName] ??
            data?.value ??
            ''
          );
        };
        if (
          fieldName === FIELD_NAME.PROFILE_MOBILE_NO ||
          fieldName === FIELD_NAME.PROFILE_EMAIL ||
          fieldName === FIELD_NAME.PROFILE_NAME
        ) {
          if (applicantFormValuesSelector?.length > 0) {
            const fIndex = applicantFormValuesSelector.findIndex(
              (item: KeyWithAnyModel) => item.applicantNo === activeDirector?.applicantNo
            );
            if (fIndex > -1) {
              setValue(applicantFormValuesSelector[fIndex]?.[fieldNameFormat(fieldName)]);
            }
          } else if (
            stagesSelector['applicants']?.[currentStages]?.[
            'applicant_' + activeDirector?.applicantNo
            ]
          ) {
            setValue(
              stagesSelector['applicants']?.[currentStages]?.[
              'applicant_' + activeDirector?.applicantNo
              ]?.[fieldNameFormat(fieldName)]
            );
          }
        } else {
          const savedValue = resolvedValue();
          setValue(
            isMobileNumberField ? (savedValue.split(COUNTRY_CODE.HYPHEN).at(-1) ?? '') : savedValue
          );
        }
        if (fieldName === FIELD_NAME.ENTITY_TYPE) {
          setFieldDisabled(resolvedValue() !== '');

          setError('');
        }

        if (handleCallback && handleFieldDispatch) {
          const result =
            fieldName === FIELD_NAME.MOBILE_NUMBER
              ? `${applicantDetails?.[FIELD_NAME.COUNTRY_CODE]}${COUNTRY_CODE.HYPHEN}${resolvedValue()}`
              : resolvedValue();
          handleCallback(data, result);
          handleFieldDispatch(fieldName, result);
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
        const requiredLabel = labelName?.trim() || 'Input';
        if (required && !val.trim() && fieldName === FIELD_NAME.OTHER_PURPOSE_OF_ACCOUNT)
          return OTHER_PURPOSE_OF_ACCOUNT_REQUIRED;
        if (required && !val.trim()) return `${requiredLabel} is required`;
        if (isNumericOnlyField && val && !/^\d+$/.test(val))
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
      [
        required,
        fieldName,
        labelName,
        isNumericOnlyField,
        fieldValidator,
        regex,
        minLength,
        maxLength,
      ]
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
        } else if (isNumericOnlyField) {
          val = val.replace(/\D/g, '');
        } else if (fieldName === FIELD_NAME.DEBIT_CARD_NAME) {
          val = val.toUpperCase();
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
        if (handleCallback && handleFieldDispatch) {
          handleCallback(data, dispatchVal);
          handleFieldDispatch(fieldName, dispatchVal);
        } else if (userSelection) {
          userSelection(fieldName, dispatchVal);
        }
      },
      [
        fieldName,
        userSelection,
        validate,
        fieldValidator,
        regex,
        data,
        handleCallback,
        handleFieldDispatch,
        region,
        isMobileNumberField,
        isCurrencyAmountField,
        isNumericOnlyField,
      ]
    );

    /*
     * Re-dispatches mobile value when region changes.
     * Ensures stored number always includes selected country code.
     */
    useEffect(() => {
      if (displayValue && (isMobileNumberField || isCurrencyAmountField) && region) {
        const numericValue = isMobileNumberField
          ? validate(value)
            ? ''
            : displayValue.replace(/\D/g, '').slice(0, 10)
          : displayValue;
        const dispatchVal = region ? `${region.code}-${numericValue}` : numericValue;
        if (handleCallback && handleFieldDispatch) {
          handleCallback(data, dispatchVal);
          handleFieldDispatch(fieldName, dispatchVal);
        } else if (userSelection) {
          userSelection(fieldName, dispatchVal);
        }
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
      const hasHyphenatedRegionCode = value?.startsWith(`${region.code}-`);
      const hasRegionCode = value?.startsWith(region.code);
      let mobileNumber = value;

      if (hasHyphenatedRegionCode) {
        mobileNumber = value?.slice(region.code.length + 1);
      } else if (hasRegionCode) {
        mobileNumber = value?.slice(region.code.length);
      }

      if (isMobileNumberField && mobileNumber?.length > 5) {
        return `${mobileNumber.slice(0, 5)} ${mobileNumber.slice(5)}`;
      }
      return mobileNumber;
    }, [isMobileNumberField, value, region.code]);

    /*
     * Syncs component error state with global field error flags.
     * Shows contextual missing-value message when stage validation fails.
     * Accordion rows never carry their own fieldName in the stage error map — only
     * the parent accordion fieldName does — so they're checked against that parent
     * flag plus this row's current emptiness instead.
     */
    useEffect(() => {
      const requiredLabel = labelName?.trim() || 'Input';
      if (
        (isSupplementaryCardholderField || data.errorFieldName) &&
        fieldErrorSelector === fieldErrorsOnMount
      )
        return;
      if (isAccordionChildField) {
        if (fieldError(fieldErrorSelector, { fieldName: errorLookupFieldName })) {
          setError(
            !value.trim()
              ? VALIDATION_MESSAGES.REQUIRED_FIELD.replace('{label}', requiredLabel)
              : ''
          );
        }
      } else if (fieldError(fieldErrorSelector, { ...data, fieldName: errorLookupFieldName })) {
        setError(
          !value.trim() && fieldName !== FIELD_NAME.OTHER_PURPOSE_OF_ACCOUNT
            ? VALIDATION_MESSAGES.REQUIRED_FIELD.replace('{label}', requiredLabel)
            : validate(value)
        );
      }
      if (isSupplementaryCardholderField) {
        setError(validate(value));
        return;
      }
    }, [
      fieldErrorSelector,
      data,
      fieldName,
      errorLookupFieldName,
      labelName,
      isAccordionChildField,
      isSupplementaryCardholderField,
      validate,
      value,
    ]);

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
      isCardholderField ||
      isOtherDocumentsField ||
      data.excludeFromFormData;

    const formNameProps = excludeFromFormData ? {} : { name: fieldName };
    const preserveLockedValue = PRESERVED_LOCKED_FIELDS.has(fieldName);
    const isPreservedFieldLocked = preserveLockedValue && (disabled || fieldDisabled);

    const transformInput = (inputValue: string): string =>
      baseFieldName === FIELD_NAME.CARD_HOLDER_NAME
        ? inputValue.replace(/[^A-Za-z ]/g, '')
        : isNumericOnlyField
          ? inputValue.replace(/\D/g, '')
          : inputValue;

    return (
      <div className={isPreservedFieldLocked ? 'text text--locked' : 'text'}>
        {fieldName !== 'profileMobileNo' &&
          fieldName !== 'profileEmail' &&
          fieldName !== 'profileName' && (
            <label htmlFor={fieldName}>
              {labelName}
              {info_label_name && (
                <div className="text__header__info__label">{info_label_name}</div>
              )}
            </label>
          )}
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
                transform={transformInput}
                id={fieldName}
                {...formNameProps}
                value={displayValue}
                placeholder={placeholder}
                minLength={minLength}
                maxLength={maxLength}
                required={required}
                disabled={!preserveLockedValue && (disabled || fieldDisabled)}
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
                showCharacterCount={
                  fieldName === FIELD_NAME.DEBIT_CARD_NAME || fieldName === FIELD_NAME.PROMO_CODE_Y
                }
              />
            )}
          </div>
        </div>
      </div>
    );
  }
);

Text.displayName = 'Text';

export default Text;
