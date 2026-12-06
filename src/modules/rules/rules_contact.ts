import type { KeyWithAnyModel, ValidationObjModel } from '../../model/common-model';
import { STAGES, STORE_KEY } from '../../assets/lang/en/json/constants.json';
import { FIELD_NAME } from '../../assets/lang/en/json/fieldName.json';
import { getUrl } from '../../utils/common';
import rulesUtils from './rules.utils';

const RulesContact = (props: KeyWithAnyModel): KeyWithAnyModel => {
  const validationObj: ValidationObjModel = {
    nonEditable: [],
    hidden: [],
  };

  const storeInfo = getUrl.getStages();
  const contactDetails = storeInfo?.stages?.[STORE_KEY.APPLICANTS]?.[STAGES.CONTACT];
  const hasSubmittedContact = Boolean(
    storeInfo?.appRefNo || (contactDetails && Object.keys(contactDetails).length > 0)
  );

  if (hasSubmittedContact) {
    validationObj.nonEditable = [`${FIELD_NAME.MOBILE_NUMBER},${FIELD_NAME.EMAIL}`];
  }

  return rulesUtils(props, validationObj);
};

export default RulesContact;
