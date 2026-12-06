import { getUrl } from './common';
import { STAGES } from '../assets/lang/en/json/constants.json';
import { FIELD_NAME } from '../assets/lang/en/json/fieldName.json';
import { hasGstLocations } from '../constants/business';

export const nextStageFun = (currentStages: string, goBack?: boolean): string => {
  const stagesObj = getUrl.getStages();
  const pages = stagesObj?.pages ?? [];
  const direction = goBack ? -1 : 1;
  let index = pages.indexOf(currentStages) + direction;
  const entityType = stagesObj?.stages?.applicants?.[STAGES.IDENTIFY_BUSINESS]?.[FIELD_NAME.ENTITY_TYPE];
  if (pages[index] === STAGES.GST_INFORMATION && !hasGstLocations(entityType)) {
    index += direction;
  }
  return pages[index];
};
