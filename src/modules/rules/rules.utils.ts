import type { FieldsetModel, KeyWithAnyModel, ValidationObjModel } from '../../model/common-model';

const rulesUtils = (props: KeyWithAnyModel, validationObj: ValidationObjModel) => {
  const result = props.map((element: Array<FieldsetModel>) => {
    return element?.map((res: FieldsetModel) => {
      if (res) {
        const eFields = res.fields?.map((res: KeyWithAnyModel) => {
          if (validationObj.modifyVisibility && validationObj.modifyVisibility.length > 0) {
            if (
              res.fieldName &&
              res.defaultVisibility &&
              res.defaultVisibility === 'N' &&
              validationObj.modifyVisibility[0].includes(res.fieldName)
            ) {
              res.defaultVisibility = 'Y';
            }
          }
          if (validationObj.fieldSetNameChange && validationObj.fieldSetNameChange.length > 0) {
            if (
              res.fieldName &&
              res.defaultVisibility === 'N' &&
              validationObj.modifyVisibility?.[0].includes(res.fieldName)
            ) {
              res.defaultVisibility = 'Y';
            }
          }
          return {
            ...res,
            editable: validationObj.nonEditable[0]?.includes(res.fieldName) ?? false,
          };
        });
        const vFields = (eFields || []).filter(
          (subElement: KeyWithAnyModel) =>
            !(
              validationObj.hidden.length > 0 &&
              validationObj.hidden[0].includes(subElement.fieldName)
            ) && subElement.defaultVisibility !== 'N'
        );

        return { ...res, fields: vFields || [] };
      }
    });
  });
  return result[0];
};

export default rulesUtils;
