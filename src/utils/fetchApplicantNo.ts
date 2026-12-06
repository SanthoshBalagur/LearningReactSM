import { getUrl } from './common';
import { STORE_KEY } from '../assets/lang/en/json/constants.json';

export const fetchApplicantNo = () => {
  const store = getUrl.getStages();
  return store?.stages[STORE_KEY.APPLICATION][STORE_KEY.ACTIVE_APPLICANT_NO];
};
