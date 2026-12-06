import { STAGES, STORE_KEY, TYPE_OF_BUSINESS } from '../assets/lang/en/json/constants.json';
import type { KeyWithAnyModel } from '../model/common-model';

export const isSoleProprietorship = (stageSelector: KeyWithAnyModel | undefined): boolean => {
  const entityType =
    stageSelector?.[STORE_KEY.APPLICANTS]?.[STAGES.IDENTIFY_BUSINESS]?.entityType ??
    stageSelector?.[STORE_KEY.QUESTIONNAIRE]?.entityType;

  if (typeof entityType !== 'string') {
    return false;
  }

  const normalizedEntityType = entityType.trim().toLowerCase();
  return (
    normalizedEntityType === TYPE_OF_BUSINESS.SOLE_PROPRIETORSHIP.toLowerCase() ||
    normalizedEntityType === TYPE_OF_BUSINESS.SOLE_PROPRIETORSHIP_TRADER.toLowerCase()
  );
};
