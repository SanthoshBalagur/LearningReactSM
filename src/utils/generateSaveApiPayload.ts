import { FIELD_NAME, PAYLOAD_KEYS } from '../assets/lang/en/json/fieldName.json';
import { Y_N_VALUES } from '../assets/lang/en/json/constants.json';

type ActiveDirector = {
  codeValue: string;
};

type UserInput = Record<string, string>;

export const generateSaveApiPayload = (userInput: UserInput, activeDirector?: ActiveDirector) => {
  const getMobileNumberParts = (mobileNumber: string): { countryCode: string; number: string } => {
    const [countryCode, number] = mobileNumber.split('-');
    return { countryCode, number };
  };
  const { countryCode, number } = getMobileNumberParts(userInput[FIELD_NAME.MOBILE_NUMBER]);
  const payload = {
    [FIELD_NAME.PARTNER_NAME]: activeDirector?.codeValue ?? userInput[FIELD_NAME.NAME],
    [FIELD_NAME.APPLICANT_TYPE]: userInput[FIELD_NAME.APPLICANT_TYPE],
    [FIELD_NAME.NAME]: userInput[FIELD_NAME.NAME],
    [FIELD_NAME.DOB]: userInput[FIELD_NAME.DOB],
    [FIELD_NAME.MOBILE_NUMBER]: number,
    [FIELD_NAME.COUNTRY_CODE]: countryCode,
    [FIELD_NAME.EMAIL]: userInput[FIELD_NAME.EMAIL],
    [PAYLOAD_KEYS.OTHER]: Y_N_VALUES.Y,
    [FIELD_NAME.NATIONALITY]: userInput[FIELD_NAME.NATIONALITY],
    [FIELD_NAME.RESIDENTIAL_ADDRESS]: JSON.parse(userInput[FIELD_NAME.RESIDENTIAL_ADDRESS]),
    [FIELD_NAME.COUNTRY_OF_RESIDENCE]: userInput[FIELD_NAME.COUNTRY_OF_RESIDENCE],
  };
  return payload;
};
