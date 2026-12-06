import RulesContact from '../modules/rules/rules_contact';
import RulesTax from '../modules/rules/rules_tax';
import RulesReview from '../modules/rules/rules_review';
import type { KeyWithAnyModel } from '../model/common-model';
import { getContentByLanguage } from './fetchContentByLanguage';
import RulesBusiness from '../modules/rules/rules_business';
import RulesPreferences from '../modules/rules/rules_preferences';
import RulesTransaction from '../modules/rules/rules_transaction';
import ThankYou from '../modules/rules/rules_thankYou';
import { STAGES } from '../assets/lang/en/json/constants.json';
import RulesIdentifyApplicant from '../modules/rules/rules_identifyApplicant';
import RulesDocumentUpload from '../modules/rules/rules_documentUpload';
import RulesMandate from '../modules/rules/rules_mandate';
import RulesConfirm from '../modules/rules/rules_confirm';
import RulesVerify from '../modules/rules/rules_verify';
import RulesAcknowledgement from '../modules/rules/rules_acknowledgement';
import RulesEntitySearch from '../modules/rules/rules_entitySearch';
import RulesIdentifyBusiness from '../modules/rules/rules_identifyBusiness';
import RulesGSTInformation from '../modules/rules/rules_gstInformation';

/**
 * The method used to filter the response based on stages and forming the grouping for page level
 * @param stageSelector Initial response
 * @param stageId current stageId
 * @returns
 */
export const stageFields = (stageSelector: Array<KeyWithAnyModel>, stageId: string) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const lableJson: any = getContentByLanguage('formSet');

  const stageFieldsValues: Array<KeyWithAnyModel> = stageSelector;
  let currentStageFields: KeyWithAnyModel | undefined;
  if (stageFieldsValues) {
    const fieldsetGroup: Array<KeyWithAnyModel[]> = [];
    const groupObj = (response: KeyWithAnyModel) => {
      return response.fields?.reduce(
        (
          prev: Array<KeyWithAnyModel>,
          { field_set_name, field_set_sub_label, ...items }: KeyWithAnyModel
        ) => {
          if (stageId) {
            const stageMetadata = lableJson?.[0]?.[stageId];
            const stageLabel = stageMetadata?.[items.fieldName];
            if (stageLabel) {
              field_set_name = stageLabel?.field_set_name ?? field_set_name;
              field_set_sub_label = stageLabel?.field_set_sub_label ?? field_set_sub_label;
              items = { ...items, ...stageLabel };
              const id = prev.findIndex(
                (item: KeyWithAnyModel) => item.field_set_name === field_set_name
              );
              fieldGroupingFunc(id, prev, field_set_name, items, field_set_sub_label);
            }
          }
          return prev;
        },
        []
      );
    };

    stageFieldsValues.forEach((data: KeyWithAnyModel) => {
      if (fieldsetGroup.length > 0) {
        fieldsetGroup[0].push(groupObj(data)[0] || []);
      } else {
        fieldsetGroup.push(groupObj(data));
      }
    });
    if (stageId === STAGES.GST_INFORMATION) {
      currentStageFields = RulesGSTInformation(fieldsetGroup);
    } else if (stageId === STAGES.ACKNOWLEDGEMENT) {
      currentStageFields = RulesAcknowledgement(fieldsetGroup);
    } else if (stageId === STAGES.CONTACT) {
      currentStageFields = RulesContact(fieldsetGroup);
    } else if (stageId === STAGES.IDENTIFY_BUSINESS) {
      currentStageFields = RulesIdentifyBusiness(fieldsetGroup);
    } else if (stageId === STAGES.ENTITY_SEARCH) {
      currentStageFields = RulesEntitySearch(fieldsetGroup);
    } else if (stageId === STAGES.PREFERENCE) {
      currentStageFields = RulesPreferences(fieldsetGroup);
    } else if (stageId === STAGES.BUSINESS) {
      currentStageFields = RulesBusiness(fieldsetGroup);
    } else if (stageId === STAGES.TRANSACTION) {
      currentStageFields = RulesTransaction(fieldsetGroup);
    } else if (stageId === STAGES.IDENTIFY_APPLICANT) {
      currentStageFields = RulesIdentifyApplicant(fieldsetGroup);
    } else if (stageId === STAGES.DOCUMENT_UPLOAD) {
      currentStageFields = RulesDocumentUpload(fieldsetGroup);
    } else if (stageId === STAGES.MANDATE) {
      currentStageFields = RulesMandate(fieldsetGroup);
    } else if (stageId === STAGES.TAX) {
      currentStageFields = RulesTax(fieldsetGroup);
    } else if (stageId === STAGES.REVIEW) {
      currentStageFields = RulesReview(fieldsetGroup);
    } else if (stageId === STAGES.THANK_YOU) {
      currentStageFields = ThankYou(fieldsetGroup);
    } else if (stageId === STAGES.CONFIRM) {
      currentStageFields = RulesConfirm(fieldsetGroup);
    } else if (stageId === STAGES.VERIFY) {
      currentStageFields = RulesVerify(fieldsetGroup);
    }
  }
  return {
    fields: currentStageFields,
  };
};

/**
 * The method used to push the fields to make a fieldset grouping
 * @param id
 * @param prev
 * @param field_set_name
 * @param items
 * @param field_set_sub_label
 */
export const fieldGroupingFunc = (
  id: number,
  prev: Array<KeyWithAnyModel>,
  field_set_name: string,
  items: KeyWithAnyModel,
  field_set_sub_label?: string
) => {
  if (id >= 0) {
    prev[id].fields.push(items);
  } else {
    prev.push({ field_set_name, field_set_sub_label, fields: [items] });
  }
};
