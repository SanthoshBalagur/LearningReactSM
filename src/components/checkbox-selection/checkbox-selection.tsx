import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { KeyWithAnyModel, LovInputValModel, StoreModel } from '../../model/common-model';
import type { AppDispatch } from '../../store/store';
import { Checkbox, CheckboxGroup } from 'sc-nitro-ui-web';
import './checkbox-selection.scss';
import { fieldError } from '../../utils/fieldLevelError';
import { FIELD_NAME } from '../../assets/lang/en/json/fieldName.json';
import DOMPurify from 'dompurify';
import {
  CHECKBOX_TEXT,
  CURRENCY_CODES,
  PURPOSE_OF_ACCOUNT_OTHERS_CODE,
} from '../../assets/lang/en/json/constants.json';
import ProfileForm from './profile-form';
import { stagesAction } from '../../store/stage-sclice';
import { Plus } from 'sc-nitro-icons';
import CountryFlags from '../selection/country-flags';
import { getFields } from '../../utils/conditionalFields';
import renderComponent from '../renderer/renderer';

interface SearchFieldConfig extends KeyWithAnyModel {
  fieldName: string;
  label_name: string;
  placeholder?: string;
  disabled?: boolean;
}
interface SearchProps {
  data: SearchFieldConfig;
  handleCallback: (fieldProps: KeyWithAnyModel, value: string | number | string[]) => void;
  handleFieldDispatch: (fieldName: string, value: string | number | string[]) => void;
}

const CheckboxSelection = ({ data, handleCallback, handleFieldDispatch }: SearchProps) => {
  /* Redux dispatch for firing actions and API thunks */
  const dispatch = useDispatch<AppDispatch>();

  /* Field metadata passed from renderer (fieldName, label_name, lov field key etc.) */
  const { fieldName, label_name: labelName, lov_field_name } = data;
  const isTransactionCheckboxFields =
    fieldName === FIELD_NAME.PURPOSE_OF_ACCOUNT || fieldName === FIELD_NAME.FUNDS_FOR_ACCOUNT;

  /*
   * Hook: useState
   * Stores selected checkbox values for this field.
   * Used for rendering checked state and validation checks.
   */
  const [values, setValues] = useState<string[]>([]);
  const initializedBaseCurrency = useRef(false);

  /*
   * Hook: useSelector
   * Error state slice for field-level validation messages
   * */
  const fieldErrorSelector = useSelector((state: StoreModel) => state.stages.error);

  /*
   * Hook: useSelector
   * LOV store (lookup values) used for non-partner checkbox lists
   */
  const lovSelector = useSelector((state: StoreModel) => state.lov.lov);
  const stagesSelector = useSelector((state: StoreModel) => state.stages.stages);
  const deleteRequestSelector = useSelector((state: StoreModel) => state.stages.deleteRequest);
  /*
   * Hook: useSelector
   * Current stage identifier from store
   */
  const currentStages = useSelector((state: StoreModel) => state.stages.currentStage);
  const directorListSelector = useSelector((state: StoreModel) => state.stages.directorList);

  /**
   * Sanitizes untrusted HTML to prevent XSS attacks.
   * @param untrustedHtml - The HTML string to sanitize.
   * @returns A sanitized HTML string safe for rendering.
   */
  const cleanHtml = (untrustedHtml: string) => DOMPurify.sanitize(untrustedHtml);

  // const error = fieldError(fieldErrorSelector, data) ? `Please provide ${labelName}` : '';

  // const stagedValue = stagesSelector?.applicants?.[currentStages]?.[fieldName] ?? '';
  // const selectedValue = stagedValue;

  const [captureElement, setCaptureElement] = useState<HTMLInputElement | null>(null);
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [newApplicant, setNewApplicant] = useState<boolean>(false);
  const [editItem, setEditItem] = useState<LovInputValModel | null>(null);
  const [currentSelection, setCurrentSelection] = useState<string | null>(null);
  const isOtherPurposeSelected =
    fieldName === FIELD_NAME.PURPOSE_OF_ACCOUNT && values.includes(PURPOSE_OF_ACCOUNT_OTHERS_CODE);
  const formsSelector = useSelector((state: StoreModel) => state.stages.forms);

  useEffect(() => {
    let result: string[] = [];

    if (stagesSelector?.applicants?.[currentStages] || stagesSelector?.questionnaire?.[fieldName]) {
      if (fieldName === 'partnerName') {
        const retriveFieldValue = Object.keys(stagesSelector.applicants.identifyApplicant);
        result = retriveFieldValue
          .filter((item) => item.startsWith('applicant_'))
          .map((item) => stagesSelector.applicants.identifyApplicant[item].name);
      }
      const stagedValue =
        stagesSelector?.applicants?.[currentStages]?.[fieldName] ??
        stagesSelector?.questionnaire?.[fieldName];
      let selectedValues: string[] = [];
      if (fieldName === FIELD_NAME.PURPOSE_OF_ACCOUNT && typeof stagedValue === 'string') {
        selectedValues = stagedValue.split(',').filter(Boolean);
      } else if (stagedValue) {
        selectedValues = [stagedValue];
      }
      result.push(...selectedValues);
    }
    if (fieldName === FIELD_NAME.BASE_CURRENCY && result.length === 0) {
      result = [CURRENCY_CODES.INR];
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValues(result);
    // Sync prefilled values into the user input store so validation/continue passes
    if (
      fieldName !== 'partnerName' &&
      fieldName !== FIELD_NAME.BASE_CURRENCY &&
      result.length > 0
    ) {
      handleCallback(data, result);
      handleFieldDispatch(fieldName, result);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (fieldName !== FIELD_NAME.BASE_CURRENCY || initializedBaseCurrency.current) return;
    initializedBaseCurrency.current = true;
    const stagedValue = stagesSelector?.applicants?.[currentStages]?.[fieldName];
    if (!stagedValue || stagedValue.length === 0) {
      handleCallback(data, [CURRENCY_CODES.INR]);
      handleFieldDispatch(fieldName, [CURRENCY_CODES.INR]);
    }
  }, [fieldName, stagesSelector, currentStages, data, handleCallback, handleFieldDispatch]);

  /*
   * Tracks the current radio value locally for immediate UI updates.
   * Falls back to previously staged value when local state is empty.
   */
  const lov = useMemo(() => {
    if (
      lov_field_name !== FIELD_NAME.PARTNER_NAME &&
      (!lov_field_name || !lovSelector?.[lov_field_name])
    ) {
      return [];
    }

    if (lov_field_name === FIELD_NAME.PARTNER_NAME) {
      const directorLov = directorListSelector ?? [];
      return JSON.parse(JSON.stringify(directorLov));
    }
    return (
      lovSelector[lov_field_name]?.length > 0 &&
      lovSelector[lov_field_name].map((item: LovInputValModel) => ({
        ...item,
      }))
    );
  }, [lovSelector, lov_field_name, directorListSelector]);

  const error = useMemo(() => {
    if (!fieldError(fieldErrorSelector, data)) {
      return '';
    }

    if (fieldName === FIELD_NAME.PARTNER_NAME) {
      const isDirectorChecked = lov.some((item: LovInputValModel) => item.checked === true);
      return isDirectorChecked || newApplicant ? '' : 'please fill the director details';
    }

    if (isTransactionCheckboxFields && values.length > 0) {
      return '';
    }

    return 'please provide ' + labelName;
  }, [
    data,
    fieldErrorSelector,
    fieldName,
    labelName,
    lov,
    newApplicant,
    isTransactionCheckboxFields,
    values,
  ]);

  const changeHandler = useCallback(
    (userInput: string[]) => {
      if (fieldName === FIELD_NAME.BASE_CURRENCY && !userInput.includes(CURRENCY_CODES.INR)) {
        userInput = [CURRENCY_CODES.INR, ...userInput];
      }
      if (userInput && userInput.length > 0) {
        setValues(userInput);
        handleCallback(data, userInput);
        handleFieldDispatch(fieldName, userInput);
        if (isTransactionCheckboxFields) {
          dispatch(stagesAction.clearFieldErrors([fieldName]));
        }
      } else {
        setValues([]);
        handleCallback(data, '');
        handleFieldDispatch(fieldName, '');
      }
    },
    [data, dispatch, fieldName, handleCallback, handleFieldDispatch, isTransactionCheckboxFields]
  );

  useEffect(() => {
    if (lov_field_name === FIELD_NAME.PARTNER_NAME) {
      lov.map((item: LovInputValModel) => {
        if (isEditMode && item.applicantNo === editItem?.applicantNo) {
          item.collapse = true;
          setIsEditMode(false);
          item.editMode = false;
        } else if (
          !isEditMode &&
          item.codeValue === captureElement?.defaultValue &&
          item.applicantNo?.toString() === captureElement.dataset.name &&
          !item.disabled
        ) {
          item.collapse = captureElement.checked;
        } else if (!isEditMode && item.applicantNo?.toString() === currentSelection) {
          item.collapse = false;
        } else {
          item.collapse = false;
        }

        item.error = !item.save;
        item.checked = values.includes(item.codeValue);
        item.disabled = item.save;
        item.editMode = item.checked && !item.collapse;

        return item;
      });

      const clonedLov = JSON.parse(JSON.stringify(lov));

      /**
       * validation
       */

      const isFormValid = () => {
        const result = {
          valid: lov
            .filter((item: LovInputValModel) => item.checked)
            .every((item: LovInputValModel) => item.save),
          values: lov
            .filter((item: LovInputValModel) => item.checked && item.save)
            .map((value: LovInputValModel) => value.codeValue)
            .join(','),
        };
        return result;
      };
      if (lov_field_name === FIELD_NAME.PARTNER_NAME) {
        if (isFormValid().valid) {
          handleCallback(data, isFormValid().values);
          handleFieldDispatch(fieldName, isFormValid().values);
        } else {
          handleCallback(data, '');
          handleFieldDispatch(fieldName, '');
        }
      }

      dispatch(stagesAction.updateDirectorFormInfo(clonedLov));
    }
  }, [values, captureElement, editItem, deleteRequestSelector]);

  const conditionalFields = useMemo<Array<KeyWithAnyModel>>(() => {
    const addFields: Array<string> = [];
    const removeFields: Array<string> = [];

    if (isOtherPurposeSelected) {
      addFields.push(FIELD_NAME.OTHER_PURPOSE_OF_ACCOUNT);
    } else if (fieldName === FIELD_NAME.PURPOSE_OF_ACCOUNT) {
      removeFields.push(FIELD_NAME.OTHER_PURPOSE_OF_ACCOUNT);
    }
    return getFields(
      formsSelector[currentStages],
      addFields,
      removeFields,
      currentStages
    )(dispatch as never) as KeyWithAnyModel[];
  }, [isOtherPurposeSelected, currentStages, dispatch, fieldName, formsSelector]);

  useEffect(() => {
    if (lov_field_name === FIELD_NAME.PARTNER_NAME) {
      lov.map((item: LovInputValModel) => {
        if (isEditMode && item.applicantNo?.toString() === editItem?.applicantNo?.toString()) {
          setIsEditMode(false);
          item.editMode = false;
        }
        if (item.applicantNo?.toString() !== editItem?.applicantNo?.toString()) {
          item.editMode = values.includes(item.codeValue);
        }
        return item;
      });

      const clonedLov = JSON.parse(JSON.stringify(lov));

      dispatch(stagesAction.updateDirectorFormInfo(clonedLov));
    }
  }, [isEditMode]);

  useEffect(() => {
    if (deleteRequestSelector && lov_field_name === FIELD_NAME.PARTNER_NAME) {
      lov.map((item: LovInputValModel) => {
        item.collapse = false;
        item.editMode = item.checked && !item.collapse;

        return item;
      });
    }
  }, [deleteRequestSelector]);

  const changeCaptureHandler = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.name === FIELD_NAME.PARTNER_NAME) {
      setCaptureElement(event.target);
    }
  };

  const handleEdit = (item: LovInputValModel) => {
    setEditItem(item);
    setIsEditMode(true);
    setCaptureElement(null);
  };

  const fetchUserDetails = (profileInfo: string) => {
    if (!profileInfo) {
      handleCallback(data, '');
      handleFieldDispatch(fieldName, '');
    }
  };

  const handleAddDirector = () => {
    setNewApplicant(true);
    handleCallback(data, '');
    handleFieldDispatch(fieldName, '');
  };

  /*
   * CheckboxGroup controls checked state via its `value` prop, so newly
   * saved/renamed directors must be merged into local `values` as well.
   */
  const addRequestResponse = (codeValue: string, previousCodeValue?: string) => {
    setNewApplicant(false);
    if (codeValue) {
      setCurrentSelection(codeValue);
    }
    setValues((prev) => {
      const withoutPrevious = previousCodeValue
        ? prev.filter((value) => value !== previousCodeValue)
        : prev;
      return withoutPrevious.includes(codeValue)
        ? withoutPrevious
        : [...withoutPrevious, codeValue];
    });
  };

  const deleteApplicant = () => {
    setNewApplicant(false);
  };

  return (
    <div className="checkbox">
      <div
        className={`checkbox-container${fieldName === FIELD_NAME.BASE_CURRENCY ? ' checkbox-container--wrap-label' : ''}`}
      >
        {fieldName !== FIELD_NAME.PARTNER_NAME && (
          <label
            className="checkbox_label"
            htmlFor={fieldName}
            aria-label={labelName}
            dangerouslySetInnerHTML={{ __html: cleanHtml(labelName) }}
          />
        )}

        <CheckboxGroup
          className={fieldName === FIELD_NAME.PARTNER_NAME ? 'checkbox__group--director' : ''}
          name={fieldName}
          value={values}
          onChange={changeHandler}
          onChangeCapture={changeCaptureHandler}
          orientation="vertical"
        >
          {fieldName === FIELD_NAME.PARTNER_NAME && (
            <label
              className="checkbox_label"
              htmlFor={fieldName}
              aria-label={labelName}
              dangerouslySetInnerHTML={{ __html: cleanHtml(labelName) }}
            />
          )}

          <div className="checkbox__options">
            {lov.map((item: LovInputValModel) => {
              return (
                <>
                  <div className="checkbox__options_item">
                    <Checkbox
                      key={item.applicantNo}
                      value={item.codeValue}
                      checked={
                        fieldName === FIELD_NAME.BASE_CURRENCY
                          ? values.includes(item.codeValue)
                          : item.checked
                      }
                      disabled={item.disabled}
                      readOnly={
                        fieldName === FIELD_NAME.BASE_CURRENCY &&
                        item.codeValue === CURRENCY_CODES.INR
                      }
                      onClick={
                        fieldName === FIELD_NAME.BASE_CURRENCY &&
                        item.codeValue === CURRENCY_CODES.INR
                          ? (event) => event.preventDefault()
                          : undefined
                      }
                      data-name={item.applicantNo}
                    >
                      {fieldName === FIELD_NAME.BASE_CURRENCY ? (
                        <span className="checkbox__currency-label">
                          <CountryFlags currency={item.codeValue} />
                          {item.codeDesc}
                        </span>
                      ) : (
                        item.codeDesc
                      )}
                    </Checkbox>

                    {fieldName === FIELD_NAME.PARTNER_NAME && (
                      <>
                        {item.editMode && (
                          <div className="checkbox__edit-btn" onClick={() => handleEdit(item)}>
                            Edit
                          </div>
                        )}
                        {item.collapse && (
                          <ProfileForm
                            data={data}
                            fetchUserDetails={fetchUserDetails}
                            activeDirector={item}
                            addRequestResponse={addRequestResponse}
                            manualApplicant={item.manualApplicant}
                          />
                        )}
                      </>
                    )}
                  </div>
                </>
              );
            })}
          </div>
        </CheckboxGroup>
      </div>
      {newApplicant && (
        <ProfileForm
          isNewApplicant={true}
          data={data}
          fetchUserDetails={fetchUserDetails}
          addRequestResponse={addRequestResponse}
          deleteApplicant={deleteApplicant}
        />
      )}

      {error && <div className="error-msg">{error}</div>}
      {isOtherPurposeSelected &&
        conditionalFields.length > 0 &&
        conditionalFields.map((currentSection: KeyWithAnyModel) => {
          return renderComponent(currentSection, handleCallback, handleFieldDispatch);
        })}
      {lov_field_name === FIELD_NAME.PARTNER_NAME && !newApplicant && (
        <div className="checkbox__add-director-btn" onClick={handleAddDirector}>
          <Plus />
          <div>
            {CHECKBOX_TEXT.ADD_DIRECTOR} <span>{CHECKBOX_TEXT.DIRECTORTYPE}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckboxSelection;
