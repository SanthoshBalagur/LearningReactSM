import { useCallback, useEffect, useMemo, useState } from 'react';
import { RadioGroup, Radio, Label } from 'sc-nitro-ui-web';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import DOMPurify from 'dompurify';
import type { KeyWithAnyModel, LovInputValModel, StoreModel } from '../../model/common-model';
import { fieldError } from '../../utils/fieldLevelError';
import './radio-with-label.scss';
import renderComponent from '../renderer/renderer';
import { getFields } from '../../utils/conditionalFields';
import { getlabelData } from '../../utils/fetchLabelData';
import { FIELD_NAME } from '../../assets/lang/en/json/fieldName.json';
import {
  Y_N_VALUES,
  INFO_TOOLTIP_VALUE,
  TYPE_OF_BUSINESS,
  LOV_DESC,
} from '../../assets/lang/en/json/constants.json';
import { Question } from 'sc-nitro-icons';
import InfoDrawer from '../info-drawer/info-drawer';
import { STAGES } from '../../assets/lang/en/json/constants.json';
import { stagesAction } from '../../store/stage-sclice';
import { lovAction } from '../../store/lov-slice';
import Address from '../address/address';
const mailingAddressData = {
  fieldName: FIELD_NAME.MAILING_ADDRESS_VALUES,
  mandatory: Y_N_VALUES.Y,
  defaultVisibility: Y_N_VALUES.N,
};

interface SearchFieldConfig extends KeyWithAnyModel {
  fieldName: string;
  label_name: string;
  placeholder?: string;
  disabled?: boolean;
}

interface SearchProps {
  data: SearchFieldConfig;
  handleCallback: (fieldProps: KeyWithAnyModel, value: string | number) => void;
  handleFieldDispatch: (fieldName: string, value: string | number) => void;
}

const RadioWithLabel = ({ data, handleCallback, handleFieldDispatch }: SearchProps) => {
  const {
    fieldName,
    label_name: labelName,
    mandatory,
    lov_field_name,
    info_tooltips,
    info_label_name,
    read_more,
  } = data;

  /*
   * Reads LOV, staged values, and validation state from Redux.
   * These selectors drive current radio value, errors, and dynamic fields.
   */
  const {
    lovSelector,
    stagesSelector,
    fieldErrorSelector,
    currentStages,
    gstSelection,
    isManualGstEntry,
    mailingAddressValues,
    formsSelector,
    conditionalFieldSelector,
    mandatoryFieldSelector,
    gstLocationSelection,
    savedGstLocationSelection,
    savedGstLocationOptions,
  } = useSelector(
    ({ lov, stages }: StoreModel) => ({
      lovSelector: lov.lov,
      stagesSelector: stages.stages,
      fieldErrorSelector: stages.error,
      currentStages: stages.currentStage,
      gstSelection: stages.userInput?.applicants?.gstAddress,
      isManualGstEntry: lov.gstAddressFormActive === true,
      mailingAddressValues:
        stages.userInput?.applicants?.[FIELD_NAME.MAILING_ADDRESS_VALUES] ??
        stages.stages?.applicants?.[stages.currentStage]?.[FIELD_NAME.MAILING_ADDRESS_VALUES] ??
        '',
      formsSelector: stages.forms,
      conditionalFieldSelector: stages.conditionalFields,
      mandatoryFieldSelector: stages.mandatoryFields,
      gstLocationSelection: stages.userInput?.applicants?.[FIELD_NAME.GST_LOCATIONS],
      savedGstLocationSelection: stages.updatedStageInputs?.find(
        (input: KeyWithAnyModel) => input.stageId === STAGES.IDENTIFY_BUSINESS
      )?.applicants?.[FIELD_NAME.GST_LOCATIONS],
      savedGstLocationOptions: stages.updatedStageInputs?.find(
        (input: KeyWithAnyModel) => input.stageId === STAGES.IDENTIFY_BUSINESS
      )?.gstLocationOptions,
    }),
    shallowEqual
  );

  const rawStagedValue =
    stagesSelector?.applicants?.[currentStages]?.[fieldName] ??
    stagesSelector?.questionnaire?.[fieldName] ??
    '';
  const stagedValue =
    fieldName === FIELD_NAME.GST_LOCATIONS
      ? typeof savedGstLocationSelection === 'string'
        ? savedGstLocationSelection
        : Array.isArray(savedGstLocationSelection) && savedGstLocationSelection.length > 0
          ? JSON.stringify({ gstLocations: savedGstLocationSelection })
          : typeof rawStagedValue === 'string'
            ? rawStagedValue
            : ''
      : rawStagedValue;

  const entityType =
    stagesSelector?.applicants?.identifyApplicantResponse?.entityType ??
    stagesSelector?.questionnaire?.entityType;
  /*
   * Tracks the current radio value locally for immediate UI updates.
   * Falls back to previously staged value when local state is empty.
   */
  const [value, setValue] = useState(stagedValue);
  const selectedValue =
    fieldName === FIELD_NAME.GSTADDRESS
      ? isManualGstEntry
        ? ''
        : (gstSelection ?? (value || stagedValue))
      : fieldName === FIELD_NAME.GST_LOCATIONS
        ? (gstLocationSelection ?? (value || stagedValue))
        : value || stagedValue;
  const isGstMailingAddress =
    currentStages === STAGES.GST_INFORMATION && fieldName === FIELD_NAME.MAILING_ADDRESS;

  const dispatch = useDispatch();

  useEffect(() => {
    if (!isGstMailingAddress) return;
    const stageFields = formsSelector[currentStages] || [];
    if (
      !stageFields.some(
        (field: KeyWithAnyModel) => field.fieldName === FIELD_NAME.MAILING_ADDRESS_VALUES
      )
    ) {
      dispatch(
        stagesAction.getStage({
          ...formsSelector,
          [currentStages]: [...stageFields, mailingAddressData],
        })
      );
    }
  }, [currentStages, dispatch, formsSelector, isGstMailingAddress]);

  // Sync prefilled value into the user input store so Continue validation passes
  useEffect(() => {
    if (fieldName === FIELD_NAME.GSTADDRESS) return;
    if (typeof stagedValue === 'string' && stagedValue) {
      handleCallback(data, stagedValue);
      handleFieldDispatch(fieldName, stagedValue);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [showInfoPopup, setShowInfoPopup] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [gstAddressFormInfo, setGstAddressFormInfo] = useState<LovInputValModel[] | null>(null);

  useEffect(() => {
    if (fieldName === FIELD_NAME.GSTADDRESS && isEditMode && gstAddressFormInfo) {
      dispatch(lovAction.updateGstAddressFormInfo(gstAddressFormInfo));
    }
  }, [dispatch, fieldName, gstAddressFormInfo, isEditMode]);

  const handleEdit = (editItem: LovInputValModel) => {
    setGstAddressFormInfo(
      (lovSelector.gstAddress || []).map((item: LovInputValModel) => ({
        ...item,
        collapse: item.codeValue === editItem.codeValue,
      }))
    );
    setIsEditMode(true);
    handleFieldDispatch(FIELD_NAME.GSTADDRESS + 'Btn', '');
  };
  /*
   * add near other derived values, after destructuring `data`
   */
  const showInfoIcon = useMemo(() => {
    return info_tooltips ? info_tooltips.toLowerCase() === INFO_TOOLTIP_VALUE : null;
  }, [info_tooltips]);

  /*
   * Builds radio options from LOV data and marks selected item.
   * Recomputes only when LOV source or selected value changes.
   */
  const lov = useMemo(() => {
    const locations =
      savedGstLocationOptions ??
      stagesSelector?.applicants?.[STAGES.IDENTIFY_BUSINESS]?.[FIELD_NAME.GST_LOCATIONS] ??
      stagesSelector?.applicants?.[STAGES.ENTITY_SEARCH]?.[FIELD_NAME.GST_LOCATIONS];
    const options =
      fieldName === FIELD_NAME.GST_LOCATIONS
        ? (Array.isArray(locations) ? locations : []).map((location: KeyWithAnyModel) => ({
            codeValue: JSON.stringify({ gstLocations: [location] }),
            codeDesc: [location.state, location.gstNumber].filter(Boolean).join('\n'),
          }))
        : lovSelector[lov_field_name];
    if (!options) {
      return [];
    }

    const hideTwoOption =
      lov_field_name === FIELD_NAME.SIGNING_INSTRUCTION &&
      (entityType === TYPE_OF_BUSINESS.SOLE_PROPRIETORSHIP ||
        entityType === TYPE_OF_BUSINESS.SOLE_PROPRIETORSHIP_TRADER);

    return options
      .filter((item: LovInputValModel) => !(hideTwoOption && item.codeValue === LOV_DESC.TWO))
      .map((item: LovInputValModel) => ({
        ...item,
        checked: item.codeValue === selectedValue,
      }));
  }, [
    lovSelector,
    lov_field_name,
    selectedValue,
    entityType,
    fieldName,
    stagesSelector,
    savedGstLocationOptions,
  ]);

  /*
   * Computes conditional child fields for yes/no branching logic.
   * Adds or removes dependent fields based on selected value.
   */
  const {
    stageFields: conditionalStageFields,
    addFields,
    removeFields,
    fields: conditionalFields,
  } = useMemo(() => {
    const configuredFields = formsSelector[currentStages] || [];
    const stageFields =
      isGstMailingAddress &&
      !configuredFields.some(
        (field: KeyWithAnyModel) => field.fieldName === FIELD_NAME.MAILING_ADDRESS_VALUES
      )
        ? [...configuredFields, mailingAddressData]
        : configuredFields;
    const addFields: Array<string> = [];
    const removeFields: Array<string> = [];

    if (selectedValue === Y_N_VALUES.Y && fieldName === FIELD_NAME.CUSTOMERS_OUT_OF_IN) {
      addFields.push(FIELD_NAME.COUNTRIES_OUT_OF_IN, FIELD_NAME.OVERSEAS_FUND_TRANSFER);
    } else if (selectedValue === Y_N_VALUES.N && fieldName === FIELD_NAME.CUSTOMERS_OUT_OF_IN) {
      removeFields.push(FIELD_NAME.COUNTRIES_OUT_OF_IN, FIELD_NAME.OVERSEAS_FUND_TRANSFER);
    } else if (selectedValue === Y_N_VALUES.Y && fieldName === FIELD_NAME.DEBIT_CARD) {
      addFields.push(
        FIELD_NAME.DEBIT_CARD_NAME,
        FIELD_NAME.DEBIT_CARD_AMOUNT,
        FIELD_NAME.CARD_HOLDER_DETAILS
      );
    } else if (selectedValue === Y_N_VALUES.N && fieldName === FIELD_NAME.DEBIT_CARD) {
      removeFields.push(
        FIELD_NAME.DEBIT_CARD_NAME,
        FIELD_NAME.DEBIT_CARD_AMOUNT,
        FIELD_NAME.CARD_HOLDER_DETAILS
      );
    } else if (isGstMailingAddress && selectedValue === Y_N_VALUES.N) {
      addFields.push(FIELD_NAME.MAILING_ADDRESS_VALUES);
    } else if (isGstMailingAddress && selectedValue === Y_N_VALUES.Y) {
      removeFields.push(FIELD_NAME.MAILING_ADDRESS_VALUES);
    } else if (selectedValue === Y_N_VALUES.Y && fieldName === FIELD_NAME.PROMO_CODE) {
      addFields.push(FIELD_NAME.PROMO_CODE_Y);
    } else if (selectedValue === Y_N_VALUES.N && fieldName === FIELD_NAME.PROMO_CODE) {
      removeFields.push(FIELD_NAME.PROMO_CODE_Y);
    }
    return {
      stageFields,
      addFields,
      removeFields,
      fields: getlabelData(
        stageFields.filter((field: KeyWithAnyModel) => addFields.includes(field.fieldName)),
        currentStages
      ),
    };
  }, [selectedValue, currentStages, fieldName, formsSelector, isGstMailingAddress]);

  useEffect(() => {
    getFields(conditionalStageFields, addFields, removeFields, currentStages)(dispatch as never);
  }, [
    conditionalStageFields,
    addFields,
    removeFields,
    currentStages,
    dispatch,
    conditionalFieldSelector,
    mandatoryFieldSelector,
  ]);

  const isGstLocationSelectionMissing =
    currentStages === STAGES.IDENTIFY_BUSINESS &&
    fieldName === FIELD_NAME.GST_LOCATIONS &&
    mandatory === Y_N_VALUES.Y &&
    (typeof selectedValue !== 'string' || !selectedValue.trim());
  const error =
    isGstLocationSelectionMissing && fieldError(fieldErrorSelector, data)
      ? 'Please select a GST location'
      : fieldError(fieldErrorSelector, data) &&
          mandatory === Y_N_VALUES.Y &&
          selectedValue.length === 0 &&
          !(fieldName === FIELD_NAME.GSTADDRESS && isManualGstEntry)
        ? labelName
        : '';

  /*
   * Combines read_more items into a single HTML string and sanitizes it
   * to prevent XSS before rendering via dangerouslySetInnerHTML.
   */
  const readMoreHtml = useMemo(() => {
    if (!read_more || read_more.length === 0) {
      return '';
    }
    const listItems = read_more.map((item: string) => `<li>${item}</li>`).join('');
    return DOMPurify.sanitize(`<ul>${listItems}</ul>`);
  }, [read_more]);

  /*
   * Handles radio selection change.
   * Updates local state and propagates value to parent callbacks.
   */
  const changeHandler = useCallback(
    (newValue: string) => {
      setValue(newValue);
      // Selecting an existing GST address cancels the unsaved Add/Edit draft.
      if (fieldName === FIELD_NAME.GSTADDRESS) {
        setIsEditMode(false);
        setGstAddressFormInfo(null);
        dispatch(lovAction.setGstAddressFormActive(false));
      }
      if (currentStages === STAGES.GST_INFORMATION && newValue) {
        if (fieldName === FIELD_NAME.GSTADDRESS) {
          dispatch(
            stagesAction.clearFieldErrors([FIELD_NAME.GSTADDRESS, FIELD_NAME.GSTADDRESS + 'Btn'])
          );
        } else if (fieldName === FIELD_NAME.MAILING_ADDRESS) {
          if (newValue === Y_N_VALUES.Y) {
            dispatch(stagesAction.clearFieldErrors([fieldName, FIELD_NAME.MAILING_ADDRESS_VALUES]));
          } else {
            dispatch(stagesAction.clearFieldErrors([fieldName]));
          }
        }
      }
      handleCallback(data, newValue);
      handleFieldDispatch(fieldName, newValue); // string is assignable to string | number ✓
    },
    [currentStages, data, dispatch, fieldName, handleCallback, handleFieldDispatch]
  );

  return (
    <div
      className={`radioWithLabel${fieldName === FIELD_NAME.GSTADDRESS || isGstMailingAddress ? ' radioWithLabel--gst' : ''}`}
    >
      {isGstMailingAddress && <hr className="radioWithLabel-gst-divider" />}
      <div className="radioWithLabel-container">
        <Label htmlFor={fieldName}>
          {labelName}
          {showInfoIcon && (
            <Question
              className="radioWithLabel-infoIcon"
              aria-hidden="true"
              onClick={() => {
                setShowInfoPopup(true);
              }}
            />
          )}
        </Label>
        <div className="radioWithLabel-right-content">
          <RadioGroup
            className={
              fieldName === FIELD_NAME.OWNERS || fieldName === FIELD_NAME.EST_VALUE_OF_TRANSACTION
                ? 'radio-width-extend'
                : ''
            }
            name={fieldName}
            value={selectedValue}
            onChange={changeHandler}
            orientation={
              fieldName === FIELD_NAME.TRANS_ACTIVITIES ||
              fieldName === FIELD_NAME.PURPOSE_OF_ACCOUNT ||
              fieldName === FIELD_NAME.ONLY_IN ||
              fieldName === FIELD_NAME.GST_LOCATIONS ||
              fieldName === FIELD_NAME.GSTADDRESS
                ? 'vertical'
                : 'horizontal'
            }
            aria-label={labelName}
          >
            {lov.map((item: LovInputValModel) => {
              const [title, ...descriptionLines] = item.codeDesc.split('\n');
              const description = descriptionLines.join('\n');
              const radio = (
                <Radio key={item.codeValue} value={item.codeValue} checked={item.checked}>
                  <div>
                    <div className={`${fieldName === FIELD_NAME.ONLY_IN ? 'title' : ''}`}>
                      {title}
                    </div>
                    {fieldName === FIELD_NAME.GSTADDRESS
                      ? descriptionLines.map((line, index) => <div key={index}>{line}</div>)
                      : description && (
                          <div
                            className={
                              fieldName === FIELD_NAME.GST_LOCATIONS
                                ? 'radioWithLabel-gst-number'
                                : undefined
                            }
                          >
                            {description}
                          </div>
                        )}
                  </div>
                </Radio>
              );
              if (fieldName !== FIELD_NAME.GSTADDRESS) return radio;
              return (
                <div key={item.codeValue} className="radioWithLabel-gst-option">
                  {radio}
                  {item.editMode && (
                    <button
                      type="button"
                      className="radioWithLabel-gst-edit"
                      aria-label={`Edit ${title} address`}
                      aria-controls="gst-custom-address"
                      onClick={(event) => {
                        event.stopPropagation();
                        handleEdit(item);
                      }}
                    >
                      Edit
                    </button>
                  )}
                </div>
              );
            })}
          </RadioGroup>
          {error && (
            <div className="error-msg" role="alert">
              {error}
            </div>
          )}
        </div>
      </div>
      {isGstMailingAddress && selectedValue === Y_N_VALUES.N && (
        <div className="gst-mailing-address">
          <label>Mailing Address</label>
          <Address
            data={mailingAddressData}
            errorInfo={fieldError(fieldErrorSelector, mailingAddressData)}
            apartmentOptional
            nativeRequired={false}
            initialValues={mailingAddressValues}
            placeholders={{
              street: 'Building and street',
              city: 'Apt or landmark (optional)',
              state: 'City',
              zip: 'State and postal code',
              country: 'Select Country',
            }}
            userSelection={(addressFieldName, addressValue) => {
              dispatch(stagesAction.setGstMailingAddressValues(addressValue));
              handleCallback(mailingAddressData, addressValue);
              handleFieldDispatch(addressFieldName, addressValue);
            }}
          />
        </div>
      )}
      {(fieldName === FIELD_NAME.CUSTOMERS_OUT_OF_IN ||
        fieldName === FIELD_NAME.DEBIT_CARD ||
        fieldName === FIELD_NAME.PROMO_CODE) &&
        selectedValue === Y_N_VALUES.Y &&
        conditionalFields.length > 0 &&
        conditionalFields.map((currentSection: KeyWithAnyModel) => {
          return renderComponent(currentSection, handleCallback, handleFieldDispatch);
        })}
      {showInfoIcon && (
        <InfoDrawer
          fieldName={fieldName}
          show={showInfoPopup}
          onClose={() => setShowInfoPopup(false)}
        />
      )}
      {info_label_name && <div className="radio__header__info__label">{info_label_name}</div>}
      {readMoreHtml && (
        <div className="readMore__container">
          <div className="read__more expand" dangerouslySetInnerHTML={{ __html: readMoreHtml }} />
        </div>
      )}
    </div>
  );
};

export default RadioWithLabel;
