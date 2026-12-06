import React, { useCallback, useEffect, useState } from 'react';
import type { KeyWithAnyModel, LovInputValModel, StoreModel } from '../../model/common-model';
import { Input } from 'sc-nitro-ui-web';
import { IndiaRectangle } from 'sc-nitro-icons';
import { useSelector } from 'react-redux';
import { PROFILE_FORM } from '../../assets/lang/en/json/constants.json';
import { trimAddress, validateAddress } from './address-validation';
import type { AddressField, AddressValues } from './address-validation';

interface AddressProps {
  errorInfo: boolean;
  data: KeyWithAnyModel;
  userSelection: (field: string, res: string) => void;
  activeDirector?: LovInputValModel;
  placeholders?: Partial<Record<AddressField, string>>;
  initialValues?: string;
  apartmentOptional?: boolean;
  nativeRequired?: boolean;
  editableCountry?: boolean;
}

const addressFields: AddressField[] = ['street', 'city', 'state', 'zip', 'country'];

const defaultAddressValues: AddressValues = {
  street: '',
  city: '',
  state: '',
  zip: '',
  country: '',
};

const Address = React.memo(
  ({
    data,
    errorInfo,
    userSelection,
    activeDirector,
    placeholders,
    initialValues,
    apartmentOptional = false,
    nativeRequired = true,
    editableCountry = false,
  }: AddressProps) => {
    const { fieldName } = data;
    /*
     * Hook: useSelector
     * Error state slice for field-level validation messages
     * */
    const currentStage = useSelector((state: StoreModel) => state.stages.currentStage);
    const stagesSelector = useSelector((state: StoreModel) => state.stages.stages);
    const applicantFormValuesSelector = useSelector(
      (state: StoreModel) => state.stages.applicantFormValues
    );

    const [value, setValue] = useState<AddressValues>(() => ({
      ...defaultAddressValues,
      ...(initialValues ? JSON.parse(initialValues) : {}),
      ...(apartmentOptional && !editableCountry ? { country: 'India' } : {}),
    }));
    const [error, setError] = useState<AddressValues>(defaultAddressValues);
    const normalizedValue = trimAddress(value);
    const requiredErrors = Object.fromEntries(
      addressFields.map((field) => [
        field,
        placeholders?.[field]
          ? `Please provide ${placeholders[field]}`
          : PROFILE_FORM.ADDRESS_FIELDS.ERRORS[
              field.toUpperCase() as keyof typeof PROFILE_FORM.ADDRESS_FIELDS.ERRORS
            ],
      ])
    ) as AddressValues;
    const validationErrors = validateAddress(normalizedValue, apartmentOptional, requiredErrors);

    useEffect(() => {
      const identifyApplicantInfo = stagesSelector['applicants'][currentStage];
      let applicantInfo: Partial<AddressValues> = {};
      if (applicantFormValuesSelector?.length > 0) {
        const fIndex = applicantFormValuesSelector?.findIndex(
          (item: KeyWithAnyModel) => item.applicantNo === activeDirector?.applicantNo
        );
        if (applicantFormValuesSelector?.length > 0 && fIndex > -1) {
          const isValueExits = applicantFormValuesSelector?.[fIndex]['residentialAddress'];
          applicantInfo = isValueExits ? JSON.parse(isValueExits) : {};
        }
      }
      if (
        identifyApplicantInfo &&
        Object.keys(identifyApplicantInfo).length > 0 &&
        activeDirector?.applicantNo &&
        identifyApplicantInfo?.['applicant_' + activeDirector?.applicantNo]
      ) {
        applicantInfo =
          identifyApplicantInfo?.['applicant_' + activeDirector?.applicantNo]?.[
            'residentialAddress'
          ] ?? {};
      }
      if (Object.keys(applicantInfo).length > 0) {
        setValue((prev) => ({
          ...prev,
          street: applicantInfo.street || '',
          city: applicantInfo.city || '',
          state: applicantInfo.state || '',
          zip: applicantInfo.zip || '',
          country: apartmentOptional && !editableCountry ? 'India' : applicantInfo.country || '',
        }));
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [stagesSelector]);

    useEffect(() => {
      if (errorInfo) {
        setError(
          validateAddress(trimAddress(value), apartmentOptional, requiredErrors, editableCountry)
        );
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [errorInfo, value, fieldName, placeholders, apartmentOptional, editableCountry]);

    const handleChange = useCallback(
      (event: React.ChangeEvent<HTMLInputElement>) => {
        const val = event.target.value;
        const field = addressFields.find(
          (addressField) => event.currentTarget.id === `${addressField}`
        );
        if (!field) {
          return;
        }
        if (field === 'country' && apartmentOptional && !editableCountry) return;

        setError((prev) => ({
          ...prev,
          [field]: '',
        }));
        setValue((prev) => ({
          ...prev,
          [field]: val,
        }));
      },
      [apartmentOptional, editableCountry]
    );

    useEffect(() => {
      let addressValue = '';
      const normalized = trimAddress(value);
      const errors = validateAddress(
        normalized,
        apartmentOptional,
        requiredErrors,
        editableCountry
      );
      if (!Object.values(errors).some(Boolean)) {
        addressValue = JSON.stringify(normalized);
      }
      userSelection(fieldName, addressValue);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value, apartmentOptional, editableCountry]);

    const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
      const field = event.currentTarget.id as AddressField;
      setValue((previous) => ({ ...previous, [field]: previous[field].trim() }));
      setError((previous) => ({ ...previous, [field]: validationErrors[field] }));
    };

    return (
      <div className="address-component">
        <div>
          {addressFields.map((field) => (
            <Input
              key={field}
              type={'text'}
              id={field}
              value={value[field]}
              readOnly={
                !editableCountry &&
                (apartmentOptional || fieldName === 'customRegisteredAddress') &&
                field === 'country'
              }
              prefix={
                (apartmentOptional || fieldName === 'customRegisteredAddress') &&
                field === 'country' &&
                value.country === 'India' ? (
                  <IndiaRectangle aria-hidden="true" />
                ) : undefined
              }
              placeholder={placeholders?.[field] ?? `Enter the ${field}`}
              required={nativeRequired && !(apartmentOptional && field === 'city')}
              inputMode="text"
              onChange={handleChange}
              autoComplete="off"
              status={error[field] ? 'error' : 'none'}
              errMessage={error[field]}
              onBlur={handleBlur}
            />
          ))}
        </div>
      </div>
    );
  }
);
Address.displayName = 'Address';
export default Address;
