import { STAGES } from '../assets/lang/en/json/constants.json';
import type { KeyWithAnyModel } from '../model/common-model';
import { FIELD_NAME } from '../assets/lang/en/json/fieldName.json';
import { getUrl } from './common';
export const generatePayload = (
  formData: FormData,
  applicants: KeyWithAnyModel,
  currentStages: string
): Record<string, unknown> => {
  if (currentStages === STAGES.GST_INFORMATION) {
    const gstApplicants = {
      ...getUrl.getStages()?.stages?.applicants?.[currentStages],
      ...applicants,
    };
    const details = JSON.parse(gstApplicants.gstAddress || '{}');
    const gstLocations = [...(details.gstLocations || [])];
    const sameMailingAddress =
      gstApplicants.mailingAddress ||
      gstApplicants.sameMailingAddress ||
      details.sameMailingAddress;
    return {
      gstLocations,
      sameMailingAddress,
      mailingAddress:
        sameMailingAddress === 'Y'
          ? gstLocations[0]?.address
          : gstApplicants.mailingAddressValues
            ? Object.values(JSON.parse(gstApplicants.mailingAddressValues))
                .filter(Boolean)
                .join(', ')
            : details.mailingAddress,
    };
  }

  const payload: Record<string, unknown> = Object.fromEntries(formData);
  if (currentStages === STAGES.TRANSACTION) {
    const purposeOfAccount = applicants[FIELD_NAME.PURPOSE_OF_ACCOUNT];
    let selectedPurposes: Array<string | File>;
    if (typeof purposeOfAccount === 'string') {
      selectedPurposes = [purposeOfAccount];
    } else {
      selectedPurposes = formData.getAll(FIELD_NAME.PURPOSE_OF_ACCOUNT);
    }
    if (selectedPurposes.length > 0 || Array.isArray(purposeOfAccount)) {
      payload[FIELD_NAME.PURPOSE_OF_ACCOUNT] = selectedPurposes.join(',');
    }
  }
  if (currentStages === STAGES.IDENTIFY_BUSINESS) {
    const gstLocationsJson = payload.gstLocations;
    if (typeof gstLocationsJson === 'string' && gstLocationsJson) {
      const gstLocationData = JSON.parse(gstLocationsJson);
      payload['gstRegistrationNumber'] = gstLocationData.gstLocations?.[0]?.gstNumber ?? '';
    }
    delete payload.gstLocations;
  }
  /*
   * Separates cardholder mobile country codes using the same format as Contact.
   */
  if (currentStages === STAGES.PREFERENCE) {
    const cardholders = applicants[FIELD_NAME.CARD_HOLDER_DETAILS];
    payload[FIELD_NAME.CARD_HOLDER_DETAILS] = Array.isArray(cardholders)
      ? cardholders.map(({ name, mobileNo }: { name: string; mobileNo: string }) => {
          const [countryCode, number] = mobileNo.split('-');
          return { name, mobileNo: (number ?? '').replace(/\s/g, ''), countryCode };
        })
      : [];
  }
  if (currentStages === STAGES.CONTACT) {
    const rawMobile = typeof applicants?.mobileNo === 'string' ? applicants.mobileNo : '';
    const flag = rawMobile.includes('-') ? rawMobile.split('-')[0] : '';
    const mobileNo = payload['mobileNo'];
    const normalizedMobileNo = typeof mobileNo === 'string' ? mobileNo.replace(/\s/g, '') : '';
    payload['mobileNo'] = `${normalizedMobileNo}`;
    payload['countryCode'] = `${flag}`;
  }

  return payload;
};
