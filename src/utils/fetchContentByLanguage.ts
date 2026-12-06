import enformSet from '../assets/lang/en/json/form-set.ts';
import type { KeyWithAnyModel } from '../model/common-model';

type FormSetItem = KeyWithAnyModel & {
  label_name: string;
  field_set_name: string;
  field_set_sub_label?: string;
  lov_field_name?: string;
};

export type FormSetContent = Array<Record<string, Record<string, FormSetItem>>>;

/**
 *
 * @param fileName to get correct json file from specific lang folder
 * @returns
 */
export const getContentByLanguage = (fileName: string): FormSetContent | undefined => {
  const contentMap: Record<string, FormSetContent> = {
    enformSet: enformSet as FormSetContent,
  };

  return contentMap[`en${fileName}`];
};
