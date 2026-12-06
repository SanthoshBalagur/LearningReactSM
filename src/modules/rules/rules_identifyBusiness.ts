import type { KeyWithAnyModel, ValidationObjModel } from '../../model/common-model';
import { getUrl } from '../../utils/common';
import rulesUtils from './rules.utils';
import { STAGES, TYPE_OF_BUSINESS } from '../../assets/lang/en/json/constants.json';
import { FIELD_NAME } from '../../assets/lang/en/json/fieldName.json';
import { hasGstLocations } from '../../constants/business';

const ENTITY_TYPES_WITHOUT_UDYAM_GST = new Set<string>([
  TYPE_OF_BUSINESS.PUBLIC_AUTHORITY,
  TYPE_OF_BUSINESS.COMPANY_LIMITED_BY_SHARES,
  TYPE_OF_BUSINESS.PRIVATE_COMPANY_LIMITED_BY_SHARES,
  TYPE_OF_BUSINESS.COOPERATIVE_SOCIETY,
  TYPE_OF_BUSINESS.TRUST_FUND,
  TYPE_OF_BUSINESS.SIMPLE_COMPANY,
]);


const RulesIdentifyBusiness = (props: KeyWithAnyModel): KeyWithAnyModel => {
  const validationObj: ValidationObjModel = {
    nonEditable: [],
    hidden: [],
  };

  const storeInfo = getUrl.getStages();
  const entityDetails = storeInfo?.stages.applicants;
  const entitySearch = entityDetails?.[STAGES.ENTITY_SEARCH];
  const identifyBusiness = entityDetails?.[STAGES.IDENTIFY_BUSINESS];


  if (entitySearch?.panNumber) {
    validationObj.nonEditable.push(FIELD_NAME.PAN_NUMBER);
    if (entitySearch[FIELD_NAME.CKYC_NUMBER]) {
      validationObj.nonEditable.push(FIELD_NAME.CKYC_NUMBER);
    }
  }
  if (identifyBusiness) {
    const entityType = identifyBusiness[FIELD_NAME.ENTITY_TYPE];
    if (entityType) {
      validationObj.nonEditable.push(FIELD_NAME.ENTITY_TYPE);
    }
    if (ENTITY_TYPES_WITHOUT_UDYAM_GST.has(entityType)) {
      validationObj.hidden.push(FIELD_NAME.UDYAM_REGISTRATION_NUMBER);
    }
    if (!hasGstLocations(entityType)) {
      validationObj.hidden.push(FIELD_NAME.GST_LOCATIONS);
    }
     if (hasGstLocations(entityType)) {
      validationObj.hidden.push(FIELD_NAME.CIN_NUMBER);
    }
  }
  if (validationObj.nonEditable.length > 0) {
    validationObj.nonEditable = [validationObj.nonEditable.join(',')];
  }
  if (validationObj.hidden.length > 0) {
    validationObj.hidden = [validationObj.hidden.join(',')];
  }

  return rulesUtils(props, validationObj);
};

export default RulesIdentifyBusiness;
