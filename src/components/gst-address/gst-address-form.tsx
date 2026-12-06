import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Input } from 'sc-nitro-ui-web';
import { Trash } from 'sc-nitro-icons';
import Address from '../address/address';
import type { KeyWithAnyModel, LovInputValModel, StoreModel } from '../../model/common-model';
import { lovAction } from '../../store/lov-slice';
import { VALIDATION_MESSAGES } from '../../assets/lang/en/json/constants.json';
import { fieldError } from '../../utils/fieldLevelError';
import { GST_ADDRESS } from '../../assets/lang/en/json/gstAddress.json';
import { deleteGstAddress, saveGstAddress } from '../../services/gst-service';
import type { AppDispatch } from '../../store/store';
import type { GstAddressEntry } from './gst-address.utils';

interface GstAddressFormProps {
  data: KeyWithAnyModel;
  activeAddress?: GstAddressEntry;
  handleCallback: (data: KeyWithAnyModel, value: string | number) => void;
  handleFieldDispatch: (fieldName: string, value: string | number) => void;
  onComplete: () => void;
}

const emptyOptions: LovInputValModel[] = [];

const validateGstNumber = (value: string): string => {
  if (!value)
    return VALIDATION_MESSAGES.REQUIRED_FIELD.replace('{label}', 'GST Registration Number');
  if (value !== value.trim()) return GST_ADDRESS.ERRORS.GST_TRAILING_SPACE;
  if (/[^a-zA-Z0-9\s]/.test(value)) return GST_ADDRESS.ERRORS.GST_INVALID_CHARACTERS;
  if (!/^[a-zA-Z0-9]+$/.test(value)) return GST_ADDRESS.ERRORS.GST_DEFAULT_ERROR;
  if (value.length !== 15) return GST_ADDRESS.ERRORS.GST_FORMAT_ERROR;
  return '';
};

const GstAddressForm = ({
  data,
  activeAddress,
  handleCallback,
  handleFieldDispatch,
  onComplete,
}: GstAddressFormProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const options = useSelector((state: StoreModel) => state.lov.lov.gstAddress) || emptyOptions;
  const selectedAddress = useSelector(
    (state: StoreModel) =>
      state.stages.userInput?.applicants?.gstAddress ??
      state.stages.stages?.applicants?.[state.stages.currentStage]?.gstAddress
  );
  const hasValidationError = useSelector(
    (state: StoreModel) =>
      fieldError(state.stages.error, data) ||
      fieldError(state.stages.error, { fieldName: 'gstAddress' })
  );
  const [value, setValue] = useState(() => ({
    location: activeAddress?.location ?? '',
    gstNumber: activeAddress?.gstNumber ?? '',
    addressValues: activeAddress?.addressValues ?? '',
  }));
  const [duplicateError, setDuplicateError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [locationTouched, setLocationTouched] = useState(false);
  const [gstNumberTouched, setGstNumberTouched] = useState(false);
  const [saveAttempted, setSaveAttempted] = useState(false);
  const gstNumberValidation = validateGstNumber(value.gstNumber);
  const canSave = Boolean(value.location.trim() && !gstNumberValidation && value.addressValues);
  const locationLabel = data.gstLocation?.label_name ?? 'GST Location';
  const gstNumberLabel = data.gstNumber?.label_name ?? 'GST Registration Number';
  const locationError =
    (locationTouched || hasValidationError === true) && !value.location.trim()
      ? VALIDATION_MESSAGES.REQUIRED_FIELD.replace('{label}', locationLabel)
      : '';
  const gstNumberError =
    value.gstNumber || gstNumberTouched || hasValidationError === true ? gstNumberValidation : '';
  const isDisabled = data.disabled === true;
  const transformInput = (inputValue: string): string => inputValue.replace(/\d/g, '');

  const userSelection = (fieldName: keyof typeof value, fieldValue: string) => {
    setValue((previous) => ({ ...previous, [fieldName]: fieldValue }));
    if (fieldName === 'addressValues') setDuplicateError('');
  };

  const completeAddress = () => {
    handleFieldDispatch(data.fieldName, '');
    handleCallback(data, '');
    onComplete();
  };

  const saveAddress = async () => {
    if (isDisabled || isSaving || isDeleting) return;
    setSaveError('');
    setDeleteError('');
    setSaveAttempted(true);
    setLocationTouched(true);
    setGstNumberTouched(true);
    if (!canSave) return;
    const address = Object.values(JSON.parse(value.addressValues)).filter(Boolean).join(', ');
    const normalizeAddress = (addressValue: string) =>
      addressValue
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .replace(/\s*,\s*/g, ',');
    const isDuplicate = options.some((item: LovInputValModel) => {
      if (item.codeValue === activeAddress?.codeValue) return false;
      try {
        const details = JSON.parse(item.codeValue);
        return (
          Array.isArray(details?.gstLocations) &&
          details.gstLocations.some(
            (existing: KeyWithAnyModel) =>
              typeof existing.address === 'string' &&
              normalizeAddress(existing.address) === normalizeAddress(address)
          )
        );
      } catch {
        return (
          normalizeAddress(item.codeDesc.split('\n').slice(1).join(' ')) ===
          normalizeAddress(address)
        );
      }
    });
    if (isDuplicate) {
      setDuplicateError(
        'This address already exists in the registered address list. Select the existing address or enter a different one.'
      );
      return;
    }
    setDuplicateError('');
    const savedLocation = {
      state: value.location.trim(),
      gstNumber: value.gstNumber.trim(),
      address,
      others: 'Y',
    };
    setIsSaving(true);
    try {
      await saveGstAddress(dispatch, savedLocation);
    } catch {
      setSaveError(GST_ADDRESS.ERRORS.SAVE_FAILED);
      return;
    } finally {
      setIsSaving(false);
    }
    const codeValue = JSON.stringify({ gstLocations: [savedLocation] });
    const savedAddress = { ...savedLocation, addressValues: value.addressValues };
    if (activeAddress) {
      dispatch(
        lovAction.updateGstAddress({ codeValue: activeAddress.codeValue, address: savedAddress })
      );
    } else {
      dispatch(lovAction.addNewGstAddress(savedAddress));
    }
    handleFieldDispatch('gstAddress', codeValue);
    handleCallback({ ...data, fieldName: 'gstAddress' }, codeValue);
    completeAddress();
  };

  const deleteAddress = async () => {
    if (!activeAddress || isDisabled || isSaving || isDeleting) return;
    setDeleteError('');
    setSaveError('');
    setIsDeleting(true);
    try {
      await deleteGstAddress(dispatch, JSON.parse(activeAddress.codeValue).gstLocations[0]);
    } catch {
      setDeleteError(GST_ADDRESS.ERRORS.DELETE_FAILED);
      return;
    } finally {
      setIsDeleting(false);
    }
    dispatch(lovAction.deleteGstAddress(activeAddress.codeValue));
    if (selectedAddress === activeAddress.codeValue) {
      handleFieldDispatch('gstAddress', '');
      handleCallback({ ...data, fieldName: 'gstAddress', mandatory: 'Y' }, '');
    }
    completeAddress();
  };

  return (
    <div id="gst-custom-address" className="gst-add-address__fields">
      {activeAddress && (
        <div className="gst-add-address__edit-header">
          <h3>{data.edit_label_name ?? 'Add new GST Address'}</h3>
          <button
            type="button"
            className="gst-add-address__delete"
            onClick={deleteAddress}
            disabled={isDisabled || isSaving || isDeleting}
            aria-busy={isDeleting}
            aria-describedby={deleteError ? 'gst-delete-error' : undefined}
          >
            <Trash aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>
      )}
      <div className="gst-add-address__row">
        <label htmlFor="gst-custom-location">{locationLabel}</label>
        <div className="gst-add-address__input-wrapper">
          <Input
            id="gst-custom-location"
            type="text"
            placeholder={data.gstLocation?.placeholder ?? 'Enter the Location'}
            transform={transformInput}
            aria-required="true"
            disabled={isDisabled || data.gstLocation?.disabled === true}
            status={locationError ? 'error' : 'none'}
            errMessage={locationError}
            onBlur={() => setLocationTouched(true)}
            onInvalid={() => setLocationTouched(true)}
            value={value.location}
            onChange={(event) => userSelection('location', event.target.value)}
          />
        </div>
      </div>
      <div className="gst-add-address__row">
        <label htmlFor="gst-custom-number">{gstNumberLabel}</label>
        <div className="gst-add-address__input-wrapper">
          <Input
            id="gst-custom-number"
            type="text"
            placeholder={data.gstNumber?.placeholder ?? 'Enter the GST Number'}
            aria-required="true"
            disabled={isDisabled || data.gstNumber?.disabled === true}
            maxLength={15}
            status={gstNumberError ? 'error' : 'none'}
            errMessage={gstNumberError}
            onBlur={() => setGstNumberTouched(true)}
            onInvalid={() => setGstNumberTouched(true)}
            value={value.gstNumber}
            onChange={(event) => userSelection('gstNumber', event.target.value.slice(0, 15))}
          />
        </div>
      </div>
      <div
        className="gst-add-address__row"
        role="group"
        aria-labelledby="gst-registration-address-label"
      >
        <div id="gst-registration-address-label">
          {data.address_label_name ?? 'GST Registration Address'}
        </div>
        <fieldset disabled={isDisabled} style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}>
          <Address
            data={data}
            errorInfo={saveAttempted || hasValidationError === true}
            apartmentOptional
            nativeRequired={false}
            initialValues={activeAddress?.addressValues}
            placeholders={{
              street: 'Building and street',
              city: 'Apt or landmark (optional)',
              state: 'City',
              zip: 'State and postal code',
              country: 'Select Country',
              ...data.addressPlaceholders,
            }}
            userSelection={(_fieldName, addressValue) =>
              userSelection('addressValues', addressValue)
            }
          />
        </fieldset>
      </div>
      {duplicateError && (
        <p id="gst-duplicate-error" className="gst-add-address__error" role="alert">
          {duplicateError}
        </p>
      )}
      {saveError && (
        <p id="gst-save-error" className="gst-add-address__error" role="alert">
          {saveError}
        </p>
      )}
      {deleteError && (
        <p id="gst-delete-error" className="gst-add-address__error" role="alert">
          {deleteError}
        </p>
      )}
      <button
        type="button"
        className={`gst-add-address__save${canSave ? '' : ' gst-add-address__save--incomplete'}`}
        onClick={saveAddress}
        disabled={isDisabled || isSaving || isDeleting}
        aria-busy={isSaving}
        aria-describedby={
          saveError ? 'gst-save-error' : duplicateError ? 'gst-duplicate-error' : undefined
        }
      >
        Save
      </button>
    </div>
  );
};

export default GstAddressForm;
