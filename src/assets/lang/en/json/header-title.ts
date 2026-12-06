import { STAGES } from './constants.json';

const headerTitle = {
  [STAGES.GST_INFORMATION]: {
    title: 'Your address and GST information',
    subTitle: '',
  },
  [STAGES.CONTACT]: {
    title: 'Please enter your contact details',
    subTitle:
      'Please ensure that these details are accurate as we’ll use them to contact you and for verification purposes.',
  },
  [STAGES.ENTITY_SEARCH]: {
    title: 'Tell us about your business',
    subTitle: '',
  },
  [STAGES.IDENTIFY_BUSINESS]: {
    title: 'Tell us about your business',
    subTitle: '',
  },
  [STAGES.PREFERENCE]: {
    title: 'Preferences for your SME account',
    subTitle: '',
  },
  [STAGES.BUSINESS]: {
    title: 'A few questions about your business',
    subTitle: '',
  },
  [STAGES.TRANSACTION]: {
    title: 'What are your transactions like?',
    subTitle: '',
  },
  [STAGES.IDENTIFY_APPLICANT]: {
    title: 'About your key stakeholders',
    subTitle:
      'Key Stakeholders may include directors, authorized signatories, beneficial owners, and/or other persons responsible for operating the account',
  },
  [STAGES.DIRECTOR]: {
    title: 'About your key stakeholders',
    subTitle:
      'Key Stakeholders may include directors, authorized signatories, beneficial owners, and/or other persons responsible for operating the account',
  },
  [STAGES.DOCUMENT_UPLOAD]: {
    title: 'We’ll need some documents from you',
    subTitle: '',
  },
  [STAGES.TAX]: {
    title: 'Tax residency status',
    subTitle: '',
  },
  [STAGES.CONFIRM]: {
    title:
      'By submitting the application, you confirm that you have read and understood and agree to be bound by the following terms and conditions.',
    subTitle:
      'Please read the following terms and conditions and documents, which constitute a legally binding agreement between you and the Bank, before proceeding with this application.',
  },
  [STAGES.REVIEW]: {
    title: 'Review the Application',
    subTitle: '',
  },
  [STAGES.MANDATE]: {
    title: 'Operating mandate of your business',
    subTitle:
      'All Approving Signatory (AP) of your business will be given a Straight2Bank (S2B) account with the roles of AP to perform online transactions and account management.',
  },
  [STAGES.VERIFY]: {
    title: 'Enter Review Code',
    subTitle: '',
  },
  [STAGES.THANK_YOU]: {
    title: '',
    subTitle: '',
  },
  [STAGES.ACKNOWLEDGEMENT]: {
    title: 'Terms and Conditions',
    subTitle: 'Please review and accept the terms below to continue your onboarding journey.',
  },
};

export default headerTitle;
