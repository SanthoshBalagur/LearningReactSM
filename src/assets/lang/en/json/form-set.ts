import { FIELD_NAME } from './fieldName.json';
import { STAGES } from './constants.json';

const formSet = [
  {
    [STAGES.GST_INFORMATION]: {
      gstAddressBtn: {
        label_name: 'GST Registered Address',
        field_set_name: ' ',
      },
      mailingAddress: {
        label_name: 'Is this also same mailing address?',
        field_set_name: ' ',
        lov_field_name: 'mailingAddress',
      },
      gstAddress: {
        label_name: 'Select the appropriate registered address',
        field_set_name: ' ',
        lov_field_name: 'gstAddress',
      },
    },
    [STAGES.CONTACT]: {
      [FIELD_NAME.EMAIL]: {
        label_name: 'Email address ',
        field_set_name: ' ',
        placeholder: 'mail@company.com',
      },
      [FIELD_NAME.MOBILE_NUMBER]: {
        label_name: 'Mobile number',
        field_set_name: ' ',
        placeholder: '00000 00000',
      },
      [FIELD_NAME.DISCLAIMER]: {
        label_name:
          'The Bank will deem the contact of the owner/ director who first submitted the application for the Applicant as the primary contact of the Applicant for this application as well as going forward.',
        field_set_name: ' ',
      },
    },
    [STAGES.ENTITY_SEARCH]: {
      [FIELD_NAME.PAN_NUMBER]: {
        label_name: 'Search with Entity PAN number',
        field_set_name: ' ',
        placeholder: 'e.g AM00201932',
      },
      [FIELD_NAME.CKYC_NUMBER]: {
        label_name: 'Entity CKYC number',
        field_set_name: ' ',
        placeholder: 'e.g. 1932992000000',
      },
    },
    [STAGES.IDENTIFY_BUSINESS]: {
      [FIELD_NAME.GST_LOCATIONS]: {
        label_name: 'Select GST locations where you are distributing goods',
        field_set_name: ' ',
      },
      [FIELD_NAME.PAN_NUMBER]: {
        label_name: 'Search with Entity PAN number',
        field_set_name: ' ',
        placeholder: 'e.g AM00201932',
      },
      [FIELD_NAME.CKYC_NUMBER]: {
        label_name: 'Entity CKYC number',
        field_set_name: ' ',
        placeholder: 'e.g. 1932992000000',
      },
      [FIELD_NAME.ENTITY_TYPE]: {
        label_name: 'Type of business',
        field_set_name: ' ',
        placeholder: '',
      },
      [FIELD_NAME.UDYAM_REGISTRATION_NUMBER]: {
        label_name: 'Udyam Aadhaar / GST number',
        field_set_name: ' ',
        placeholder: '',
      },
      [FIELD_NAME.SEARCH_INFO]: {
        label_name:
          'Search with PAN number or Entity CKYC number to prefill the business information.',
        field_set_name: ' ',
      },
      [FIELD_NAME.CIN_NUMBER]: {
        label_name: 'CIN number',
        field_set_name: ' ',
        placeholder: '',
        info_tooltip: 'Y',
      },
    },
    [STAGES.PREFERENCE]: {
      [FIELD_NAME.TYPE_OF_ACCOUNT]: {
        label_name: 'Which type(s) of account* would you like to open?',
        field_set_name: ' ',
        placeholder: '',
        lov_field_name: FIELD_NAME.TYPE_OF_ACCOUNT,
        drawer_title: 'Select account',
      },
      [FIELD_NAME.BASE_CURRENCY]: {
        label_name: 'Select currencies for your {accountName} {accountNoun}',
        field_set_name: ' ',
        lov_field_name: FIELD_NAME.BASE_CURRENCY,
      },
      [FIELD_NAME.FCY_CURRENCIES]: {
        label_name: 'Select currencies for your foreign currency account',
        field_set_name: ' ',
        lov_field_name: FIELD_NAME.FCY_CURRENCIES,
      },
      [FIELD_NAME.TRADE_SERVICE]: {
        label_name: 'Do you require Trade Services?',
        field_set_name: ' ',
        placeholder: '',
        lov_field_name: FIELD_NAME.TRADE_SERVICE,
      },
      chequebook: {
        label_name: 'Do you need a cheque book** for your Account ?',
        field_set_name: ' ',
        placeholder: '',
        lov_field_name: FIELD_NAME.CHEQUEBOOK,
      },
      [FIELD_NAME.TYPE_OF_TASC_AND_GBG_ACCOUNT]: {
        label_name: 'Select the type of TASC&GBG Account',
        field_set_name: ' ',
        placeholder: '',
        lov_field_name: FIELD_NAME.TYPE_OF_TASC_AND_GBG_ACCOUNT,
      },
      [FIELD_NAME.DEBIT_CARD]: {
        label_name: 'Do you need debit card(s)?',
        field_set_name: ' ',
        placeholder: '',
        lov_field_name: FIELD_NAME.DEBIT_CARD,
      },
      [FIELD_NAME.DEBIT_CARD_NAME]: {
        label_name: 'Preferred company name to appear on debit card',
        field_set_name: ' ',
        placeholder: '',
      },
      [FIELD_NAME.DEBIT_CARD_AMOUNT]: {
        label_name: 'Maximum amount allowed per transaction',
        field_set_name: ' ',
        placeholder: '',
        lov_field_name: FIELD_NAME.DEBIT_CARD_AMOUNT,
        drawer_title: 'Select amount',
      },
      [FIELD_NAME.CARD_HOLDER_DETAILS]: {
        label_name: 'Card holders details',
        field_set_name: 'Card Holders Details',
        placeholder: '',
      },
      [FIELD_NAME.CARD_HOLDER_NAME]: {
        label_name: 'Name',
        field_set_name: 'Card Holders Details',
        placeholder: '',
      },
      [FIELD_NAME.CARD_HOLDER_MOBILE_NO]: {
        label_name: 'Mobile number',
        field_set_name: 'Card Holders Details',
        placeholder: '',
      },
      [FIELD_NAME.DISCLAIMER]: {
        label_name:
          '*We only accept account opening for accounts owned by depositor(s)’s own right in this application.',
        field_set_name: '  ',
        placeholder: '',
      },
      [FIELD_NAME.CHEQUE_BOOK_DISCLAIMER]: {
        label_name:
          "**A fee may be applicable for your cheque book application. For details, please refer to the Bank's Service Charges Booklet. We will provide bearer and uncrossed cheque by default. If you would like to have order or crossed cheque, please contact our Banking Service Hotline (852) 2886 6988 for more information.",
        field_set_name: '  ',
        placeholder: '',
      },
    },
    [STAGES.BUSINESS]: {
      [FIELD_NAME.PRIMARY_INDUSTRY]: {
        label_name: 'Primary Industry',
        field_set_name: ' ',
        placeholder: '',
        lov_field_name: FIELD_NAME.PRIMARY_INDUSTRY,
      },
      [FIELD_NAME.NATURE_OF_BUSINESS]: {
        label_name: 'Please provide exact nature of your business',
        field_set_name: ' ',
        placeholder: '',
      },
      [FIELD_NAME.SECONDARY_INDUSTRY]: {
        label_name: 'Secondary Industry',
        field_set_name: ' ',
        placeholder: '',
        lov_field_name: FIELD_NAME.SECONDARY_INDUSTRY,
      },
      [FIELD_NAME.SECONDARY_TEXT]: {
        label_name: 'Add secondary Industry(optional)',
        field_set_name: ' ',
        placeholder: '',
      },
      [FIELD_NAME.BUSINESS_IN_GBA]: {
        label_name: 'Does any of these statements describe your business?',
        field_set_name: ' ',
        placeholder: '',
        lov_field_name: FIELD_NAME.BUSINESS_IN_GBA,
        read_more: [
          'Currently in 12 months, 30% or more of your business activities takes/will take place in any Greater Bay Area (GBA) cities or regions except India',
          'There are offices or factories set up in any GBA cities or regions except India',
          'Employing staff from any GBA cities or regions except India',
          'Holding 10% or more of shares in any company registered in any GBA cities or regions except India',
          'Have 50% or more beneficial owners from GBA cities or regions except India',
        ],
      },
      [FIELD_NAME.WEBSITE]: {
        label_name: 'Please provide your company website',
        field_set_name: ' ',
        placeholder: 'e.g. company.com',
        info_label_name: 'Leave blank if not applicable',
      },
      [FIELD_NAME.SAME_MAILING_ADDRESS]: {
        label_name:
          'Is your operating address as shown in the business registration certificate the same as your mailing address?',
        field_set_name: ' ',
        placeholder: '',
        lov_field_name: FIELD_NAME.SAME_MAILING_ADDRESS,
      },
      [FIELD_NAME.OWNERS]: {
        label_name: 'How many employees (including owners) does the company have?',
        field_set_name: ' ',
        placeholder: '',
        lov_field_name: FIELD_NAME.OWNERS,
      },
      [FIELD_NAME.REFERRED_BY_CSP]: {
        label_name: 'Are you referred by a Corporate Service Provider?',
        field_set_name: ' ',
        lov_field_name: FIELD_NAME.REFERRED_BY_CSP,
        info_tooltips: 'no',
      },
      [FIELD_NAME.REGISTERED_ADDRESS_BY_CSP]: {
        label_name:
          'Is your business using a registered address belonging to a Corporate Service Provider or a co-working space?',
        field_set_name: ' ',
        lov_field_name: FIELD_NAME.REGISTERED_ADDRESS_BY_CSP,
      },
      [FIELD_NAME.SANCTIONS]: {
        label_name: 'Economic Sanction',
        field_set_name: ' ',
        lov_field_name: FIELD_NAME.SANCTIONS,
        info_label_name:
          'Does your business and/or its associates (including Directors/Shareholders/Signatories) have any direct or indirect business dealings with the countries/territories or parties* subject to economic sanction?',
        info_tooltips: 'yes',
      },
      [FIELD_NAME.PEP]: {
        label_name: 'Political Exposure',
        field_set_name: ' ',
        lov_field_name: FIELD_NAME.PEP,
        info_label_name:
          'Are any connected parties or beneficial owners of the business directly or indirectly connected to a Politically Exposed Person?',
        info_tooltips: 'yes',
      },
      [FIELD_NAME.OPERATIONS]: {
        label_name: 'Do any of these statements describe your business operations?',
        field_set_name: ' ',
        lov_field_name: FIELD_NAME.OPERATIONS,
        read_more: [
          'Financial Services or payment related Industries',
          'Precious Metals and stones, Jewelry, Diamond',
          'Linkage with Foreign Government',
          'Political organization or NGO or Charitable organization',
          'Trust and Corporate Service Providers',
          'Casinos or Gambling',
          'Relating to crypto assets or digital payment services',
          'Defense goods, weapons, or any goods and services supplied to armed forces or law enforcement agencies',
          'Real Estate Agencies',
          'Cash/Currency Courier',
          'Personal Investment Companies/Personal Investment Vehicles',
          'Providing any goods and technology or funding/financial services directly or indirectly in connection with the possession or use of, chemical, biological, radiological or nuclear weapons.',
        ],
      },
    },
    [STAGES.TRANSACTION]: {
      [FIELD_NAME.PURPOSE_OF_ACCOUNT]: {
        label_name: 'What is the purpose of your account(s)?',
        field_set_name: ' ',
        placeholder: '',
        lov_field_name: FIELD_NAME.PURPOSE_OF_ACCOUNT,
      },
      [FIELD_NAME.OTHER_PURPOSE_OF_ACCOUNT]: {
        label_name: 'Please provide details',
        field_set_name: ' ',
        placeholder: '',
      },
      [FIELD_NAME.FUNDS_FOR_ACCOUNT]: {
        label_name: 'How will the business fund the account(s)?',
        field_set_name: ' ',
        placeholder: '',
        lov_field_name: FIELD_NAME.FUNDS_FOR_ACCOUNT,
      },
      [FIELD_NAME.AVG_BALANCE_AMOUNT]: {
        label_name:
          'What is your average balance anticipated to be maintained in your account(s) opened with us?',
        field_set_name: ' ',
        placeholder: 'Enter cash deposit amount',
      },
      [FIELD_NAME.EST_SALES_TURNOVER]: {
        label_name: 'What is your estimated monthly sales turnover?',
        field_set_name: ' ',
        placeholder: 'Enter cash deposit amount',
      },
      [FIELD_NAME.EST_VALUE_OF_TRANSACTION]: {
        label_name: 'What is your estimated monthly number of transactions?',
        field_set_name: ' ',
        placeholder: 'Enter cash deposit amount',
        lov_field_name: FIELD_NAME.EST_VALUE_OF_TRANSACTION,
      },
      [FIELD_NAME.TRANS_ACTIVITIES]: {
        label_name:
          'What is your estimated monthly total value of incoming & outgoing transaction activities for the account(s)?',
        field_set_name: ' ',
        placeholder: 'Enter cash deposit amount',
        lov_field_name: FIELD_NAME.TRANS_ACTIVITIES,
      },
      [FIELD_NAME.CUSTOMERS_OUT_OF_IN]: {
        label_name: 'Do you have suppliers/customers outside of India?',
        field_set_name: ' ',
        placeholder: 'Enter cash deposit amount',
        lov_field_name: FIELD_NAME.CUSTOMERS_OUT_OF_IN,
      },
      [FIELD_NAME.OVERSEAS_FUND_TRANSFER]: {
        label_name:
          'What proportion of your total transaction value will involve overseas fund transfers?',
        field_set_name: ' ',
      },
      [FIELD_NAME.COUNTRIES_OUT_OF_IN]: {
        label_name: 'Select the top 5 country / region where supplier /customers are located',
        field_set_name: ' ',
        lov_field_name: FIELD_NAME.COUNTRIES_OUT_OF_IN,
        placeholder: 'Select the top 5 country/ region.',
        image: true,
      },
      [FIELD_NAME.CASH_DEPOSIT_WITHDRAWAL]: {
        label_name:
          'What percentage of the monthly transactional value are expected to be cash deposits and withdrawal?',
        field_set_name: ' ',
        placeholder: 'Enter cash deposit amount',
      },
      [FIELD_NAME.GST_DETAILS]: {
        label_name: 'GST Details',
        field_set_name: ' ',
        lov_field_name: FIELD_NAME.GST_DETAILS,
        placeholder: 'Enter GST details',
      },
      [FIELD_NAME.TRANSACTION_DETAILS]: {
        label_name: 'Your transactions details(optional)',
        field_set_name: ' ',
        lov_field_name: 'transactionDetails',
      },
      [FIELD_NAME.NUMBER_OF_DEPOSITS]: {
        label_name: 'Number of deposits',
        field_set_name: ' ',
      },
      [FIELD_NAME.VALUE_OF_DEPOSITS]: {
        label_name: 'Value of deposits',
        field_set_name: ' ',
        placeholder: '',
      },
      [FIELD_NAME.NUMBER_OF_WITHDRAWALS]: {
        label_name: 'Number of withdrawals',
        field_set_name: ' ',
      },
      [FIELD_NAME.VALUE_OF_WITHDRAWALS]: {
        label_name: 'Value of withdrawals',
        field_set_name: ' ',
        placeholder: '',
      },
    },
    [STAGES.IDENTIFY_APPLICANT]: {
      [FIELD_NAME.PARTNER_NAME]: {
        label_name: 'Tell us who the key stakeholders in your company are',
        field_set_name: ' ',
        lov_field_name: FIELD_NAME.PARTNER_NAME,
      },
      [FIELD_NAME.RM_ID]: {
        label_name: 'Your Relationship Manager ID',
        field_set_name: ' ',
      },
      [FIELD_NAME.PROMO_CODE]: {
        label_name: 'Do you have a Promo code?',
        field_set_name: ' ',
        lov_field_name: FIELD_NAME.PROMO_CODE,
      },
      [FIELD_NAME.PROMO_CODE_Y]: {
        label_name: '',
        field_set_name: ' ',
        placeholder: 'Enter Promo code',
      },
    },
    [STAGES.MANDATE]: {
      [FIELD_NAME.SIGNING_INSTRUCTION]: {
        label_name: 'Signing Instruction',
        field_set_name: ' ',
        lov_field_name: FIELD_NAME.SIGNING_INSTRUCTION,
      },
      [FIELD_NAME.SIGNATURE_SPECIMEN]: {
        label_name: 'Signature Specimen',
        field_set_name: ' ',
        lov_field_name: FIELD_NAME.SIGNATURE_SPECIMEN,
      },
      [FIELD_NAME.DISCLAIMER]: {
        label_name:
          '*In case you would like to have other signing instruction or update your signing instruction in the future, you may always do so by contacting us. Please visit our website for the relevant contact information.',
        field_set_name: ' ',
      },
      [FIELD_NAME.TC_ACCEPTANCE]: {
        label_name:
          'I, as the director/ owner of the Applicant, hereby certify that the resolutions set out in this mandate are a true extract of the resolutions of the board of directors / partners of the Applicant passed with effect from the date of this application.',
        field_set_name: ' ',
      },
    },
    [STAGES.DOCUMENT_UPLOAD]: {
      [FIELD_NAME.CERTIFICATE_OF_INCORPORATION]: {
        label_name: 'Certificate of Incorporation (COI)',
        field_set_name: 'Retrieved Documents',
        field_set_sub_label:
          'These are documents we’ve retrieved from the system; if you have a newer document, you may upload them manually in the Additional Documents section below',
        placeholder: '',
      },
      [FIELD_NAME.MEMORANDUM_OF_ASSOCIATION]: {
        label_name: 'Memorandum & Articles of Association (MOA / AOA)',
        field_set_name: 'Retrieved Documents',
        field_set_sub_label:
          'These are documents we’ve retrieved from the system; if you have a newer document, you may upload them manually in the Additional Documents section below',
        placeholder: '',
      },
      [FIELD_NAME.BOARD_RESOLUTION]: {
        label_name: 'Board Resolution',
        field_set_name: 'Document Required',
        field_set_sub_label: 'Please ensure you have uploaded the following documents:',
        placeholder: '',
      },
      [FIELD_NAME.ADDITIONAL_DOCUMENT_INFO]: {
        label_name: 'If you have any additional documents to provide, please upload them here.',
        field_set_name: 'Additional Documents (optional)',
        placeholder: '',
      },
      [FIELD_NAME.ADDITIONAL_DOCUMENTS_LIST]: {
        label_name: ' ',
        field_set_name: 'Additional Documents (optional)',
        placeholder: 'Select',
        lov_field_name: 'AdditionalDocumentsList',
        drawer_title: '',
      },
      [FIELD_NAME.OTHER_DOCUMENTS]: {
        label_name: 'Tell us what document are you uploading',
        field_set_name: ' ',
        placeholder: '',
      },
    },
    [STAGES.TAX]: {
      [FIELD_NAME.BUSINESS_TYPE]: {
        label_name: 'Is your business a tax resident in India only?',
        field_set_name: ' ',
        placeholder: '',
        lov_field_name: FIELD_NAME.BUSINESS_TYPE,
      },
      [FIELD_NAME.ONLY_IN]: {
        label_name: 'How would you describe your business?',
        field_set_name: ' ',
        placeholder: '',
        lov_field_name: FIELD_NAME.ONLY_IN,
      },
      [FIELD_NAME.GREEN_CARD_HOLDER]: {
        label_name: 'Are you a Green Card Holder?',
        field_set_name: ' ',
        placeholder: '',
        lov_field_name: FIELD_NAME.GREEN_CARD_HOLDER,
        info_tooltips: 'no',
      },
    },
    [STAGES.REVIEW]: {
      [FIELD_NAME.TYPE_OF_ACCOUNT]: {
        label_name: 'Which type(s) of account would you like?',
        field_set_name: 'Account Preference',
        lov_field_name: FIELD_NAME.TYPE_OF_ACCOUNT,
      },
      [FIELD_NAME.BUSINESS_ESSENTIAL_CURRENCY]: {
        label_name: 'Currencies for your current account',
        field_set_name: 'Account Preference',
        lov_field_name: FIELD_NAME.BUSINESS_ESSENTIAL_CURRENCY,
      },
      [FIELD_NAME.TRADE_SERVICE]: {
        label_name: 'Do you require Trade Services?',
        field_set_name: 'Account Preference',
        lov_field_name: FIELD_NAME.TRADE_SERVICE,
      },
      [FIELD_NAME.CHEQUEBOOK]: {
        label_name: 'Do you need a cheque book** for your Business Essential Account ?',
        field_set_name: 'Account Preference',
        lov_field_name: FIELD_NAME.CHEQUEBOOK,
      },
      [FIELD_NAME.DEBIT_CARD]: {
        label_name: 'Do you need debit card(s)?',
        field_set_name: 'Account Preference',
        lov_field_name: FIELD_NAME.DEBIT_CARD,
      },
      [FIELD_NAME.DEBIT_CARD_NAME]: {
        label_name: 'Preferred company name to appear on debit card',
        field_set_name: 'Account Preference',
      },
      [FIELD_NAME.DEBIT_CARD_AMOUNT]: {
        label_name: 'Maximum amount allowed per transaction',
        field_set_name: 'Account Preference',
        lov_field_name: FIELD_NAME.DEBIT_CARD_AMOUNT,
      },
      [FIELD_NAME.CARD_HOLDER_DETAILS]: {
        label_name: 'Card Holders Details',
        field_set_name: 'Account Preference',
        fields: {
          [FIELD_NAME.CARD_HOLDER_NAME]: { label_name: 'Name' },
          [FIELD_NAME.CARD_HOLDER_MOBILE_NO]: { label_name: 'Mobile number' },
        },
      },
      [FIELD_NAME.PRIMARY_INDUSTRY]: {
        label_name: 'Primary Industry',
        field_set_name: 'About the Business',
        lov_field_name: FIELD_NAME.PRIMARY_INDUSTRY,
      },
      [FIELD_NAME.NATURE_OF_BUSINESS]: {
        label_name: 'Please provide exact nature of your business',
        field_set_name: 'About the Business',
        placeholder: '',
      },
      [FIELD_NAME.SECONDARY_INDUSTRY]: {
        label_name: 'Secondary Industry',
        field_set_name: 'About the Business',
        placeholder: '',
        lov_field_name: FIELD_NAME.SECONDARY_INDUSTRY,
      },
      [FIELD_NAME.BUSINESS_IN_GBA]: {
        label_name: 'Does any of these statements describe your business?',
        field_set_name: 'About the Business',
        lov_field_name: FIELD_NAME.BUSINESS_IN_GBA,
        read_more: [
          'Currently in 12 months, 30% or more of your business activities takes/will take place in any Greater Bay Area (GBA) cities or regions except India',
          'There are offices or factories set up in any GBA cities or regions except India',
          'Employing staff from any GBA cities or regions except India',
          'Holding 10% or more of shares in any company registered in any GBA cities or regions except India',
          'Have 50% or more beneficial owners from GBA cities or regions except India',
        ],
      },
      [FIELD_NAME.WEBSITE]: {
        label_name: 'Please provide your company website',
        field_set_name: 'About the Business',
        info_label_name: 'Leave blank if not applicable',
      },
      [FIELD_NAME.SAME_MAILING_ADDRESS]: {
        label_name:
          'Is your operating address as shown in the business registration certificate the same as your mailing address?',
        field_set_name: 'About the Business',
        lov_field_name: FIELD_NAME.SAME_MAILING_ADDRESS,
      },
      [FIELD_NAME.OWNERS]: {
        label_name: 'How many employees (including owners) does the company have?',
        field_set_name: 'About the Business',
        lov_field_name: FIELD_NAME.OWNERS,
      },
      [FIELD_NAME.REFERRED_BY_CSP]: {
        label_name: 'Are you referred by a Corporate Service Provider?',
        field_set_name: 'About the Business',
        lov_field_name: FIELD_NAME.REFERRED_BY_CSP,
        info_tooltips: 'no',
      },
      [FIELD_NAME.REGISTERED_ADDRESS_BY_CSP]: {
        label_name:
          'Is your business using a registered address belonging to a Corporate Service Provider or a co-working space?',
        field_set_name: 'About the Business',
        lov_field_name: FIELD_NAME.REGISTERED_ADDRESS_BY_CSP,
      },
      [FIELD_NAME.SANCTIONS]: {
        label_name: 'Economic Sanction',
        field_set_name: 'About the Business',
        lov_field_name: FIELD_NAME.SANCTIONS,
        info_label_name:
          'Does your business and/or its associates (including Directors/Shareholders/Signatories) have any direct or indirect business dealings with the countries/territories or parties* subject to economic sanction?',
        info_tooltips: 'no',
      },
      [FIELD_NAME.PEP]: {
        label_name: 'Political Exposure',
        field_set_name: 'About the Business',
        lov_field_name: FIELD_NAME.PEP,
        info_label_name:
          'Are any connected parties or beneficial owners of the business directly or indirectly connected to a Politically Exposed Person?',
        info_tooltips: 'no',
      },
      [FIELD_NAME.OPERATIONS]: {
        label_name: 'Do any of these statements describe your business operations?',
        field_set_name: 'About the Business',
        lov_field_name: FIELD_NAME.OPERATIONS,
        read_more: [
          'Financial Services or payment related Industries',
          'Precious Metals and stones, Jewelry, Diamond',
          'Linkage with Foreign Government',
          'Political organization or NGO or Charitable organization',
          'Trust and Corporate Service Providers',
          'Casinos or Gambling',
          'Relating to crypto assets or digital payment services',
          'Defense goods, weapons, or any goods and services supplied to armed forces or law enforcement agencies',
          'Real Estate Agencies',
          'Cash/Currency Courier',
          'Personal Investment Companies/Personal Investment Vehicles',
          'Providing any goods and technology or funding/financial services directly or indirectly in connection with the possession or use of, chemical, biological, radiological or nuclear weapons.',
        ],
      },
      [FIELD_NAME.PURPOSE_OF_ACCOUNT]: {
        label_name: 'What is the purpose of your account(s)?',
        field_set_name: 'Business Transaction',
        lov_field_name: FIELD_NAME.PURPOSE_OF_ACCOUNT,
      },
      [FIELD_NAME.FUNDS_FOR_ACCOUNT]: {
        label_name: 'How will the business fund the account(s)?',
        field_set_name: 'Business Transaction',
        lov_field_name: FIELD_NAME.FUNDS_FOR_ACCOUNT,
      },
      [FIELD_NAME.AVG_BALANCE_AMOUNT]: {
        label_name:
          'What is your average balance anticipated to be maintained in your account(s) opened with us?',
        field_set_name: 'Business Transaction',
      },
      [FIELD_NAME.EST_SALES_TURNOVER]: {
        label_name: 'What is your estimated monthly sales turnover?',
        field_set_name: 'Business Transaction',
      },
      [FIELD_NAME.EST_VALUE_OF_TRANSACTION]: {
        label_name: 'What is your estimated monthly number of transactions?',
        field_set_name: 'Business Transaction',
        lov_field_name: FIELD_NAME.EST_VALUE_OF_TRANSACTION,
      },
      [FIELD_NAME.TRANS_ACTIVITIES]: {
        label_name:
          'What is your estimated monthly total value of incoming & outgoing transaction activities for the account(s)?',
        field_set_name: 'Business Transaction',
        lov_field_name: FIELD_NAME.TRANS_ACTIVITIES,
      },
      [FIELD_NAME.CUSTOMERS_OUT_OF_IN]: {
        label_name: 'Do you have suppliers/customers outside of India?',
        field_set_name: 'Business Transaction',
        lov_field_name: FIELD_NAME.CUSTOMERS_OUT_OF_IN,
      },
      [FIELD_NAME.OVERSEAS_FUND_TRANSFER]: {
        label_name:
          'What proportion of your total transaction value will involve overseas fund transfers?',
        field_set_name: 'Business Transaction',
      },
      [FIELD_NAME.COUNTRIES_OUT_OF_IN]: {
        label_name: 'Select the top 5 country / region where supplier /customers are located',
        field_set_name: 'Business Transaction',
        lov_field_name: FIELD_NAME.COUNTRIES_OUT_OF_IN,
      },
      [FIELD_NAME.CASH_DEPOSIT_WITHDRAWAL]: {
        label_name:
          'What percentage of the monthly transactional value are expected to be cash deposits and withdrawal?',
        field_set_name: 'Business Transaction',
      },
      [FIELD_NAME.GST_DETAILS]: {
        label_name: 'GST Details',
        field_set_name: 'Business Transaction',
        lov_field_name: FIELD_NAME.GST_DETAILS,
      },
      [FIELD_NAME.BUSINESS_TYPE]: {
        label_name: 'Is your business a tax resident in India only?',
        field_set_name: 'Tax Residency Status',
        lov_field_name: FIELD_NAME.BUSINESS_TYPE,
      },
      [FIELD_NAME.ONLY_IN]: {
        label_name: 'How would you describe your business?',
        field_set_name: 'Tax Residency Status',
        lov_field_name: FIELD_NAME.ONLY_IN,
      },
      [FIELD_NAME.PROMO_CODE_Y]: {
        label_name: 'Promo code',
        field_set_name: 'Key Stakeholders',
        placeholder: 'Enter Promo code',
      },
      [FIELD_NAME.GREEN_CARD_HOLDER]: {
        label_name: 'Are you a Green Card Holder?',
        field_set_name: 'Tax Residency Status',
        lov_field_name: FIELD_NAME.GREEN_CARD_HOLDER,
      },
      [FIELD_NAME.SIGNING_INSTRUCTION]: {
        label_name: 'Signing Instruction',
        field_set_name: 'Operating Mandate',
        lov_field_name: FIELD_NAME.SIGNING_INSTRUCTION,
      },
      [FIELD_NAME.SIGNATURE_SPECIMEN]: {
        label_name: 'Signature Specimen',
        field_set_name: 'Operating Mandate',
        lov_field_name: FIELD_NAME.SIGNATURE_SPECIMEN,
      },
      [FIELD_NAME.TC_ACCEPTANCE]: {
        label_name:
          'I, as the director/ owner of the Applicant, hereby certify that the resolutions set out in this mandate are a true extract of the resolutions of the board of directors / partners of the Applicant passed with effect from the date of this application.',
        field_set_name: 'Operating Mandate',
      },
      [FIELD_NAME.NATURE_OF_BUSINESS]: {
        label_name: 'Nature of Business',
        field_set_name: 'About the Business',
      },
      [FIELD_NAME.DIRECTOR_DETAILS]: {
        label_name: 'Key Stakeholders',
        field_set_name: 'Key Stakeholders',
        fields: {
          [FIELD_NAME.APPLICANT_TYPE]: {
            label_name: 'Applicant type',
            lov_field_name: FIELD_NAME.APPLICANT_TYPE,
          },
          [FIELD_NAME.NAME]: { label_name: 'Name' },
          [FIELD_NAME.RESIDENTIAL_ADDRESS]: {
            label_name: 'Residential address',
          },
          [FIELD_NAME.DOB]: { label_name: 'Date of Birth' },
          [FIELD_NAME.MOBILE_NUMBER]: { label_name: 'Mobile Number' },
          [FIELD_NAME.EMAIL]: { label_name: 'Email address' },
        },
      },
      [FIELD_NAME.RM_ID]: {
        label_name: 'Your Relationship Manager ID',
        field_set_name: 'Key Stakeholders',
      },
      [FIELD_NAME.PROMO_CODE]: {
        label_name: 'Do you have a Promo code?',
        field_set_name: 'Key Stakeholders',
        lov_field_name: FIELD_NAME.PROMO_CODE,
      },
      [FIELD_NAME.TRANSACTION_DETAILS]: {
        label_name: 'Your transactions details',
        field_set_name: 'Business Transaction',
        lov_field_name: FIELD_NAME.TRANSACTION_DETAILS,
        fields: {
          [FIELD_NAME.NUMBER_OF_DEPOSITS]: { label_name: 'Number of deposits' },
          [FIELD_NAME.VALUE_OF_DEPOSITS]: { label_name: 'Value of deposits' },
          [FIELD_NAME.NUMBER_OF_WITHDRAWALS]: { label_name: 'Number of withdrawals' },
          [FIELD_NAME.VALUE_OF_WITHDRAWALS]: { label_name: 'Value of withdrawals' },
        },
      },
    },
    [STAGES.CONFIRM]: {
      [FIELD_NAME.TNC_NOTES]: {
        label_name: 'Confirmation',
        field_set_name: ' ',
        Tnc_notes1:
          "In case of discrepancies between the English and Chinese versions of the above Terms and Conditions, the English version shall apply and prevail. All Terms and Conditions listed above are available on the Bank's website.",
        Tnc_notes2:
          'The Bank would not use the personal data of yours (or your representative(s)) for direct marketing that may be provided to the subject Applicant without consent from you (or your representative(s)). Please select the relevant option if you (or your representative(s)) do not consent the Bank to use the data of yours (or your representative(s)) (including any investment profile completed by you (or your representative(s)) before or after this application) for direct marketing that may be provided to the subject Applicant as set out in the Bank\'s Notice to customers and other individuals relating to the Personal Data (Privacy) Ordinance ("Ordinance") and the Code of Practice on Consumer Credit Data. If not opted-out, you are deemed to give consent to the Bank to so use such data as noted above.',
        Tnc_notes3:
          'Deposit in the account(s) applied hereunder is (are) deposit(s) qualified for protection under the Deposit Protection Scheme in India. However, a time deposit with a tenor exceeding 5 years will NOT be protected under the Scheme.',
        Tnc_notes4:
          "You may, at any time after the set up of your account, make changes to the above arrangements by contacting our Banking Service Hotline (852) 2886 6988 or submitting a S2B Maintenance Form which is available on the Bank's website. You confirm and declare that all information provided in this form are true, accurate and complete; otherwise it may constitute the offence of fraud. You hereby confirm that all information of the business (included but not limited to directorship and shareholding) registered in Company Registry is the up-to-date. You confirm and declare that all information provided in this form are, to the best of your knowledge and belief, correct and complete.",
        Tnc_notes5:
          'By proceeding, you are agreeing to the use of cookies in accordance to the Cookie policy',
      },
      [FIELD_NAME.DYNAMIC_TNC]: {
        label_name: '',
        field_set_name: ' ',
      },
      [FIELD_NAME.TNC_NOTES1]: {
        label_name: 'Terms and Conditions',
        field_set_name: ' ',
      },
    },
    [STAGES.THANK_YOU]: {
      [FIELD_NAME.THANK_YOU]: {
        label_name: ' ',
        field_set_name: 'An email will be sent to you and other owners/directors',
      },
    },
    [STAGES.VERIFY]: {
      [FIELD_NAME.REVIEW_CODE]: {
        label_name: ' ',
        field_set_name: ' ',
        placeholder: '',
      },
      [FIELD_NAME.SEARCH_RESULTS]: {
        label_name: ' ',
        field_set_name: ' ',
        placeholder: '',
      },
    },
    [STAGES.ACKNOWLEDGEMENT]: {
      [FIELD_NAME.ACCEPTANCE]: {
        label_name: '',
        field_set_name: ' ',
        placeholder: '',
      },
    },
  },
];

export default formSet;
