import type { KeyWithAnyModel } from '../model/common-model';

/**
 * Method used to notify the global field level errors
 * @param fieldErrorSelector stage response
 * @param props current field object to identify the field error
 * @returns
 */
export const fieldError = (
  fieldErrorSelector: KeyWithAnyModel | null,
  data: KeyWithAnyModel
): boolean => {
  if (fieldErrorSelector) {
    if (Object.keys(fieldErrorSelector).length > 0) {
      const isErrorExits = Object.hasOwn(fieldErrorSelector, data?.fieldName as string);
      return isErrorExits;
    }
  }
  return false;
};
