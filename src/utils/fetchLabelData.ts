import type { KeyWithAnyModel } from '../model/common-model';
import { getContentByLanguage } from './fetchContentByLanguage';

type StageComponent = KeyWithAnyModel & {
  fieldName: string;
};

type CountryCode = {
  codeValue: string;
  codeDesc: string;
};

type LabelData = {
  label_name?: string;
  field_set_name?: string;
  [key: string]: unknown;
};

export const getlabelData = (
  stageComponents: Array<StageComponent>,
  currentStages: string,
  countryList: Array<CountryCode> = []
): Array<KeyWithAnyModel> => {
  const labelJson = getContentByLanguage('formSet');
  const stageLabels = labelJson?.[0]?.[currentStages];

  if (!stageLabels) {
    return [];
  }

  return stageComponents.map((item: StageComponent) => {
    const fieldLabel = stageLabels[item.fieldName] as LabelData | undefined;

    if (!fieldLabel?.field_set_name) {
      const countryValue = item.fieldName.split('tin_')[1];
      const countryDesc = countryList.find(
        (code: CountryCode) => code.codeValue === countryValue
      )?.codeDesc;

      stageLabels[item.fieldName] = {
        label_name: `Tax Identification Number (TIN) of ${countryDesc ?? ''}`.trim(),
        field_set_name: ' ',
      };
    }

    return { ...item, ...(stageLabels[item.fieldName] as LabelData) };
  });
};
