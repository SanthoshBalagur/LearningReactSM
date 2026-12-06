import { GST_ADDRESS } from '../../assets/lang/en/json/gstAddress.json';

export type AddressField = 'street' | 'city' | 'state' | 'zip' | 'country';
export type AddressValues = Record<AddressField, string>;

const addressPattern = new RegExp(GST_ADDRESS.REGEX.ADDRESS, 'u');
const cityPattern = new RegExp(GST_ADDRESS.REGEX.CITY, 'u');

const addressLineRule = {
  maxLength: 255,
  pattern: addressPattern,
  invalidMessage: 'Enter a valid address using letters, numbers and address punctuation.',
};
const gstAddressRules = {
  street: addressLineRule,
  city: addressLineRule,
  state: {
    maxLength: 100,
    pattern: cityPattern,
    invalidMessage: 'Enter a valid city using letters and spaces, without numbers or special symbols.',
  },
};

export const trimAddress = (values: AddressValues): AddressValues => ({
  street: values.street.trim(),
  city: values.city.trim(),
  state: values.state.trim(),
  zip: values.zip.trim(),
  country: values.country.trim(),
});

export const validateAddress = (
  values: AddressValues,
  apartmentOptional: boolean,
  requiredErrors: AddressValues,
  editableCountry = false,
): AddressValues => {
  const errors: AddressValues = { street: '', city: '', state: '', zip: '', country: '' };
  for (const field of Object.keys(errors) as AddressField[]) {
    if (!values[field] && !(apartmentOptional && field === 'city')) {
      errors[field] = requiredErrors[field];
    }
  }
  if (!apartmentOptional) return errors;

  for (const field of ['street', 'city', 'state'] as const) {
    if (!values[field]) continue;
    const { maxLength, pattern, invalidMessage } = gstAddressRules[field];
    if (values[field].length > maxLength) {
      errors[field] = `Maximum  ${maxLength} characters allowed.`;
    } else if (!pattern.test(values[field])) {
      errors[field] = invalidMessage;
    }
  }

  if (!editableCountry && values.country && values.country !== 'India') {
    errors.country = 'Country must be India.';
  }
  return errors;
};