import type { KeyWithAnyModel } from '../model/common-model';
import { stagesAction } from '../store/stage-sclice';
import type { AppDispatch } from '../store/store';
import { getlabelData } from './fetchLabelData';

type FieldComponent = KeyWithAnyModel & {
  fieldName: string;
  mandatory?: string;
};

type CountryCode = {
  codeValue: string;
  codeDesc: string;
};

type ConditionalFieldSelector = {
  newFields: Record<string, string>;
  removedFields: Record<string, string>;
};

export type UserInputMap = Record<string, string | number | boolean | null | undefined>;

export const getFields = (
  fields: Array<FieldComponent>,
  newFields: Array<string>,
  removeFields: Array<string>,
  currentStage: string,
  countryList: Array<CountryCode> = []
): ((dispatch: AppDispatch) => Array<KeyWithAnyModel>) => {
  return (dispatch: AppDispatch) => {
    const removeAddToggleFieldFn = (showFields: Array<string>, removedFields: Array<string>) => {
      dispatch(stagesAction.removeMandatoryFields(removedFields));
      dispatch(
        stagesAction.removeAddToggleField({
          removeFields: removedFields,
          newFields: showFields,
          value: '',
        })
      );
    };

    if (newFields.length > 0 || removeFields.length > 0) {
      removeAddToggleFieldFn(newFields, removeFields);
    }

    if (newFields.length === 0 || fields.length === 0) {
      return [];
    }

    const newFieldSet = new Set(newFields);
    const newFieldsMandate: Array<string> = [];

    fields.forEach((field: FieldComponent) => {
      if (newFieldSet.has(field.fieldName) && field.mandatory === 'Y') {
        newFieldsMandate.push(field.fieldName);
      }
    });

    dispatch(stagesAction.getMandatoryFields(newFieldsMandate));

    const stageComponents = fields.filter((field: FieldComponent) =>
      newFieldSet.has(field.fieldName)
    );
    return getlabelData(stageComponents, currentStage, countryList);
  };
};

export const deleteConditionalFieldSelector = (
  updateUserInputs: UserInputMap,
  conditionalFieldSelector: ConditionalFieldSelector
): (() => Promise<UserInputMap>) => {
  return async () => {
    const removedFields = Object.keys(conditionalFieldSelector.removedFields);
    if (removedFields.length > 0) {
      removedFields.forEach((key: string) => {
        delete updateUserInputs[key];
      });
    }

    return updateUserInputs;
  };
};

export const assignUpdateUserInput = (
  getUsInput: UserInputMap,
  updateUserInputs: UserInputMap
): (() => Promise<UserInputMap>) => {
  return async () => {
    Object.keys(getUsInput).forEach((field: string) => {
      if (field in updateUserInputs) {
        updateUserInputs[field] = getUsInput[field];
      }
    });

    return updateUserInputs;
  };
};
