import { STAGES } from '../assets/lang/en/json/constants.json';

/* Maps review field_set_name back to the stage where that section was originally filled. */
export const REVIEW_SECTION_STAGE_MAP: Record<string, string> = {
  'Account Preference': STAGES.PREFERENCE,
  'About the Business': STAGES.BUSINESS,
  'Business Transaction': STAGES.TRANSACTION,
  'Identify Applicant': STAGES.IDENTIFY_APPLICANT,
  'Tax Residency Status': STAGES.TAX,
  'Operating Mandate': STAGES.MANDATE,
  'Key Stakeholders': STAGES.IDENTIFY_APPLICANT,
};

/**
 * Resolves the stage that owns a given review section, used to route the edit-icon click.
 */
export const getReviewEditStage = (fieldSetName: string): string | undefined =>
  REVIEW_SECTION_STAGE_MAP[fieldSetName];
