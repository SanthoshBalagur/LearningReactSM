import type { KeyWithAnyModel, ValidationObjModel } from '../../model/common-model';
import rulesUtils from './rules.utils';

const RulesGSTInformation = (props: KeyWithAnyModel): KeyWithAnyModel => {
  const validationObj: ValidationObjModel = {
    nonEditable: [],
    hidden: [],
  };

  return rulesUtils(props, validationObj);
};

export default RulesGSTInformation