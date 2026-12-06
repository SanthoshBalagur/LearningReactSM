import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Button } from 'sc-nitro-ui-web';
import { fieldError } from '../../utils/fieldLevelError';
import { useDispatch, useSelector } from 'react-redux';
import type { KeyWithAnyModel, LovInputValModel, StoreModel } from '../../model/common-model';
import { stagesAction } from '../../store/stage-sclice';
import type { AppDispatch } from '../../store/store';
import Address from '../address/address';
import DatePicker from '../date-picker/date-picker';
import './profile-form.scss';
import Selection from '../selection/selection';
import { STAGES, PROFILE_FORM } from '../../assets/lang/en/json/constants.json';
import { FIELD_NAME } from '../../assets/lang/en/json/fieldName.json';
import { generateSaveApiPayload } from '../../utils/generateSaveApiPayload';
import { fetchApiData } from '../../utils/api';
import Text from '../text/text';
import { Trash } from 'sc-nitro-icons';

type ProfileFormProps = {
  data: KeyWithAnyModel;
  fetchUserDetails: (profileInfo: string) => void;
  activeDirector?: LovInputValModel;
  addRequestResponse: (codeValue: string, previousCodeValue?: string) => void;
  isNewApplicant?: boolean;
  deleteApplicant?: () => void;
  manualApplicant?: boolean;
};

type ProfileFormValues = {
  [FIELD_NAME.APPLICANT_TYPE]: string;
  [FIELD_NAME.NAME]: string;
  [FIELD_NAME.NATIONALITY]: string;
  [FIELD_NAME.COUNTRY_OF_RESIDENCE]: string;
  [FIELD_NAME.RESIDENTIAL_ADDRESS]: string;
  [FIELD_NAME.DOB]: string;
  [FIELD_NAME.MOBILE_NUMBER]: string;
  [FIELD_NAME.EMAIL]: string;
  [FIELD_NAME.SAVE]: string;
};

type ProfileFormFieldKey = keyof ProfileFormValues;

type ComponentType = 'Selection' | 'Text' | 'Address' | 'DatePicker';

const INITIAL_PROFILE_FORM_VALUES: ProfileFormValues = {
  [FIELD_NAME.APPLICANT_TYPE]: '',
  [FIELD_NAME.NAME]: '',
  [FIELD_NAME.NATIONALITY]: '',
  [FIELD_NAME.COUNTRY_OF_RESIDENCE]: '',
  [FIELD_NAME.RESIDENTIAL_ADDRESS]: '',
  [FIELD_NAME.DOB]: '',
  [FIELD_NAME.MOBILE_NUMBER]: '',
  [FIELD_NAME.EMAIL]: '',
  [FIELD_NAME.SAVE]: '',
};

const REQUIRED_PROFILE_FORM_FIELDS: ProfileFormFieldKey[] = [
  FIELD_NAME.NAME,
  FIELD_NAME.EMAIL,
  FIELD_NAME.APPLICANT_TYPE,
  FIELD_NAME.NATIONALITY,
  FIELD_NAME.COUNTRY_OF_RESIDENCE,
  FIELD_NAME.RESIDENTIAL_ADDRESS,
  FIELD_NAME.DOB,
  FIELD_NAME.MOBILE_NUMBER,
];

const FIELD_ERROR_MESSAGES: Partial<Record<ProfileFormFieldKey, string>> = {
  [FIELD_NAME.NAME]: PROFILE_FORM.FIELD_ERRORS.NAME,
  [FIELD_NAME.EMAIL]: PROFILE_FORM.FIELD_ERRORS.EMAIL,
  [FIELD_NAME.APPLICANT_TYPE]: PROFILE_FORM.FIELD_ERRORS.APPLICANT_TYPE,
  [FIELD_NAME.NATIONALITY]: PROFILE_FORM.FIELD_ERRORS.NATIONALITY,
  [FIELD_NAME.COUNTRY_OF_RESIDENCE]: PROFILE_FORM.FIELD_ERRORS.COUNTRY_OF_RESIDENCE,
  [FIELD_NAME.RESIDENTIAL_ADDRESS]: PROFILE_FORM.FIELD_ERRORS.RESIDENTIAL_ADDRESS,
  [FIELD_NAME.DOB]: PROFILE_FORM.FIELD_ERRORS.DOB,
  [FIELD_NAME.MOBILE_NUMBER]: PROFILE_FORM.FIELD_ERRORS.MOBILE_NO,
  [FIELD_NAME.SAVE]: PROFILE_FORM.FIELD_ERRORS.SAVE,
};

const TEXT_FIELD_REGEX: Partial<Record<string, string>> = {
  [FIELD_NAME.PROFILE_MOBILE_NO]: '/^[6-9]\\d{9}$/',
  [FIELD_NAME.PROFILE_EMAIL]: '/^[A-Za-z0-9]+([._-][A-Za-z0-9]+)*@[A-Za-z-]+(\\.[A-Za-z-]+)+$/',
  [FIELD_NAME.PROFILE_NAME]: '/^[A-Za-z ]+$/',
};

const toProfileFormField = (fieldName: string): ProfileFormFieldKey =>
  (fieldName.startsWith('profile')
    ? fieldName.replace(/^profile/, '').replace(/^./, (c) => c.toLowerCase())
    : fieldName) as ProfileFormFieldKey;

type ProfileFieldConfig = {
  key: string;
  componentType: ComponentType;
  label?: string;
  errorKey?: ProfileFormFieldKey;
};

const PROFILE_FORM_FIELDS: ProfileFieldConfig[] = [
  {
    key: FIELD_NAME.APPLICANT_TYPE,
    componentType: 'Selection',
    label: PROFILE_FORM.LABELS.APPLICANT_TYPE,
    errorKey: FIELD_NAME.APPLICANT_TYPE,
  },
  {
    key: FIELD_NAME.PROFILE_NAME,
    componentType: 'Text',
    label: PROFILE_FORM.LABELS.NAME,
    errorKey: FIELD_NAME.NAME,
  },
  {
    key: FIELD_NAME.NATIONALITY,
    componentType: 'Selection',
    label: PROFILE_FORM.LABELS.NATIONALITY,
    errorKey: FIELD_NAME.NATIONALITY,
  },
  {
    key: FIELD_NAME.COUNTRY_OF_RESIDENCE,
    componentType: 'Selection',
    label: PROFILE_FORM.LABELS.COUNTRY_OF_RESIDENCE,
    errorKey: FIELD_NAME.COUNTRY_OF_RESIDENCE,
  },
  {
    key: FIELD_NAME.RESIDENTIAL_ADDRESS,
    componentType: 'Address',
    label: PROFILE_FORM.LABELS.ADDRESS,
  },
  { key: FIELD_NAME.DOB, componentType: 'DatePicker' },
  {
    key: FIELD_NAME.PROFILE_MOBILE_NO,
    componentType: 'Text',
    label: PROFILE_FORM.LABELS.MOBILE_NO,
    errorKey: FIELD_NAME.MOBILE_NUMBER,
  },
  {
    key: FIELD_NAME.PROFILE_EMAIL,
    componentType: 'Text',
    label: PROFILE_FORM.LABELS.EMAIL,
    errorKey: FIELD_NAME.EMAIL,
  },
];

type FormFieldRowProps = {
  label?: string;
  error?: string;
  children: React.ReactNode;
};

const FormFieldRow = ({ label, error, children }: FormFieldRowProps) => (
  <div className="profile-form">
    <div className="profile-form-field">
      {label && <label>{label}</label>}
      <div className="profile-form-field-wrapper">{children}</div>
    </div>
    {error && <span className="error-message">{error}</span>}
  </div>
);

const ProfileForm = React.memo(
  ({
    data,
    fetchUserDetails,
    activeDirector,
    addRequestResponse,
    isNewApplicant,
    deleteApplicant,
    manualApplicant,
  }: ProfileFormProps) => {
    const fieldErrorSelector = useSelector((state: StoreModel) => state.stages.error);
    const directorListSelector = useSelector((state: StoreModel) => state.stages.directorList);
    const stagesSelector = useSelector((state: StoreModel) => state.stages.stages);
    const applicantFormValuesSelector = useSelector(
      (state: StoreModel) => state.stages.applicantFormValues
    );
    const currentStage = useSelector((state: StoreModel) => state.stages.currentStage);

    const dispatch = useDispatch<AppDispatch>();
    const [value, setValue] = useState<ProfileFormValues>(INITIAL_PROFILE_FORM_VALUES);
    const [error, setError] = useState<ProfileFormValues>(INITIAL_PROFILE_FORM_VALUES);

    const isFormValid = useMemo(
      () => REQUIRED_PROFILE_FORM_FIELDS.every((field) => Boolean(value[field])),
      [value]
    );

    // Render-time "adjust state when a prop changes" sync (see https://react.dev/learn/you-might-not-need-an-effect)
    // avoids calling setState directly inside a useEffect body.
    const [syncedApplicant, setSyncedApplicant] = useState<{
      stageData?: KeyWithAnyModel;
      directorKey?: string;
    }>({});

    const identifyApplicantInfo = stagesSelector['applicants']?.[currentStage];
    const directorKey = activeDirector
      ? `${activeDirector.applicantNo}-${activeDirector.codeValue}`
      : undefined;
    const needsApplicantSync =
      !!activeDirector &&
      (syncedApplicant.stageData !== identifyApplicantInfo ||
        syncedApplicant.directorKey !== directorKey);

    if (needsApplicantSync && activeDirector) {
      let applicantInfo1 = {};
      if (applicantFormValuesSelector?.length > 0) {
        const fIndex = applicantFormValuesSelector.findIndex(
          (item: LovInputValModel) => item.applicantNo === activeDirector?.applicantNo
        );
        if (fIndex > -1) {
          applicantInfo1 = applicantFormValuesSelector[fIndex];
        }
      }
      const applicantInfo =
        Object.keys(applicantInfo1).length > 0
          ? applicantInfo1
          : identifyApplicantInfo?.['applicant_' + activeDirector?.applicantNo];
      setSyncedApplicant({
        stageData: identifyApplicantInfo,
        directorKey,
      });
      setValue((prev) => ({
        ...prev,
        [FIELD_NAME.APPLICANT_TYPE]: applicantInfo?.applicantType || '',
        [FIELD_NAME.NAME]: applicantInfo?.name || '',
        [FIELD_NAME.NATIONALITY]: applicantInfo?.nationality || '',
        [FIELD_NAME.COUNTRY_OF_RESIDENCE]: applicantInfo?.countryOfResidence || '',
        [FIELD_NAME.RESIDENTIAL_ADDRESS]: applicantInfo?.residentialAddress || '',
        [FIELD_NAME.DOB]: applicantInfo?.dob || '',
        [FIELD_NAME.MOBILE_NUMBER]: applicantInfo?.mobileNo || '',
        [FIELD_NAME.EMAIL]: applicantInfo?.email || '',
        [FIELD_NAME.SAVE]: applicantInfo?.save || '',
      }));
    }

    const [syncedFieldError, setSyncedFieldError] = useState<{
      selector?: KeyWithAnyModel;
      data?: KeyWithAnyModel;
    }>({});
    const needsFieldErrorSync =
      fieldError(fieldErrorSelector, data) &&
      (syncedFieldError.selector !== fieldErrorSelector || syncedFieldError.data !== data);

    if (needsFieldErrorSync) {
      setSyncedFieldError({ selector: fieldErrorSelector, data });
      setError((prev) => ({
        ...prev,
        ...Object.fromEntries(
          Object.entries(FIELD_ERROR_MESSAGES).map(([field, message]) => [
            field,
            value[field as ProfileFormFieldKey] ? '' : (message ?? ''),
          ])
        ),
      }));
    }

    const [syncedIsNewApplicant, setSyncedIsNewApplicant] = useState<boolean | undefined>(
      undefined
    );
    if (isNewApplicant !== syncedIsNewApplicant) {
      setSyncedIsNewApplicant(isNewApplicant);
      setError(INITIAL_PROFILE_FORM_VALUES);
    }

    /* Clears the inline validation errors whenever the checkbox is checked/unchecked */
    const [syncedActiveDirectorForReset, setSyncedActiveDirectorForReset] = useState<
      LovInputValModel | undefined
    >(undefined);
    if (activeDirector && activeDirector !== syncedActiveDirectorForReset) {
      setSyncedActiveDirectorForReset(activeDirector);
      setError(INITIAL_PROFILE_FORM_VALUES);
    }

    useEffect(() => {
      fetchUserDetails('');
      const directorLength = () => {
        if (directorListSelector?.length === 0) {
          return 1;
        }
        return directorListSelector.length + 1;
      };
      dispatch(
        stagesAction.saveApplicantFormDetails({
          ...value,
          applicantNo: activeDirector?.applicantNo ?? directorLength(),
        })
      );
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value, activeDirector]);

    const saveHandler = useCallback(async () => {
      const request = {
        name: STAGES.SAVE,
        payload: generateSaveApiPayload(value, activeDirector),
      };
      await fetchApiData(dispatch, request);
      dispatch(
        stagesAction.saveDirectorInfo({ activeDirector: activeDirector, request: request.payload })
      );
      const isDirectorExists = directorListSelector.some(
        (item: LovInputValModel) => item.applicantNo === activeDirector?.applicantNo
      );
      if (!isDirectorExists) {
        dispatch(stagesAction.addNewDirector(value[FIELD_NAME.NAME]));
        addRequestResponse(value[FIELD_NAME.NAME]);
      } else {
        dispatch(
          stagesAction.updateDirectorInfo({ currentSelection: activeDirector, userInput: value })
        );
        addRequestResponse(value[FIELD_NAME.NAME], activeDirector?.applicantNo?.toString());
      }
    }, [value, activeDirector, directorListSelector, dispatch, addRequestResponse]);

    const userSelection = useCallback((field: string, res: string) => {
      const key = toProfileFormField(field);
      setValue((prev) => ({ ...prev, [key]: res }));
      setError((prev) => ({ ...prev, [key]: '' }));
    }, []);

    const renderComponent = useCallback(
      (fieldName: string, componentType: ComponentType) => {
        const form: KeyWithAnyModel & { fieldName: string } = {
          ...data,
          componentType,
          fieldName,
        };
        if (componentType === 'Selection') {
          form.lov_field_name = fieldName;
        }
        if (componentType === 'Text') {
          form.regex = TEXT_FIELD_REGEX[fieldName];
          return <Text data={form} userSelection={userSelection} activeDirector={activeDirector} />;
        }
        if (componentType === 'Address') {
          return (
            <Address
              errorInfo={!!error[FIELD_NAME.RESIDENTIAL_ADDRESS]}
              data={form}
              userSelection={userSelection}
              activeDirector={activeDirector}
            />
          );
        }
        if (componentType === 'DatePicker') {
          return (
            <DatePicker
              errorInfo={!!error[FIELD_NAME.DOB]}
              data={form}
              userSelection={userSelection}
              activeDirector={activeDirector}
            />
          );
        }
        return (
          <Selection data={form} userSelection={userSelection} activeDirector={activeDirector} />
        );
      },
      [data, error, activeDirector, userSelection]
    );

    const deleteNewApplicant = useCallback(async () => {
      if (activeDirector) {
        const request = {
          name: STAGES.DELETE,
          payload: generateSaveApiPayload(value, activeDirector),
        };
        await fetchApiData(dispatch, request);
        dispatch(stagesAction.deleteDirector(activeDirector));
      }
      deleteApplicant?.();
    }, [activeDirector, deleteApplicant, dispatch, value]);

    return (
      <div className="profile-form-container">
        {(isNewApplicant || manualApplicant) && (
          <div className="profile-form">
            <div className="profile-form-header">
              {isNewApplicant && <div>{PROFILE_FORM.ADD_NEW_APPLICANT}</div>}
              <button type="button" className="profile-form-delete" onClick={deleteNewApplicant}>
                <Trash stroke="vars.$color-sc-red" />
                {PROFILE_FORM.DELETE}
              </button>
            </div>
          </div>
        )}

        {PROFILE_FORM_FIELDS.map(({ key, componentType, label, errorKey }) => (
          <FormFieldRow key={key} label={label} error={errorKey ? error[errorKey] : undefined}>
            {renderComponent(key, componentType)}
          </FormFieldRow>
        ))}

        <div className="profile-form">
          <div className="profile-form-field">
            <Button
              isDisabled={!isFormValid}
              isLoading={false}
              layout="center"
              radius="default"
              size="small"
              type="button"
              variant="lightPrimary"
              onClick={saveHandler}
            >
              {PROFILE_FORM.SAVE_BUTTON}
            </Button>
            {error[FIELD_NAME.SAVE] && isFormValid && (
              <span className="error-message">{error[FIELD_NAME.SAVE]}</span>
            )}
          </div>
        </div>
      </div>
    );
  }
);
ProfileForm.displayName = 'ProfileForm';
export default ProfileForm;
