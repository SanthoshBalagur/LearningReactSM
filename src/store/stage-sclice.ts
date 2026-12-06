import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { KeyWithAnyModel, LovInputValModel, UserFields } from '../model/common-model';
import { LOADER, STAGES, STORE_KEY } from '../assets/lang/en/json/constants.json';

type StageSliceState = {
  stages: KeyWithAnyModel;
  allPages: KeyWithAnyModel;
  pages: Array<string>;
  forms: KeyWithAnyModel;
  lov: KeyWithAnyModel;
  userInput: UserFields;
  conditionalFields: { newFields: KeyWithAnyModel; removedFields: KeyWithAnyModel };
  currentStage: string;
  isThankYouStage: boolean;
  mandatoryFields: Array<string>;
  updatedStageInputs: Array<KeyWithAnyModel>;
  error: KeyWithAnyModel;
  errorCode: string;
  entityValue: number;
  directorList: Array<LovInputValModel> | null;
  appRefNo: null | string;
  applicantNo: null | string;
  loaderStatus: (typeof LOADER)[keyof typeof LOADER];
  signImage: string;
  verifyOtpStatus: boolean;
  directorDetails: {
    [key: string]: KeyWithAnyModel;
  };
  directorFormInfo: Array<LovInputValModel> | null;
  applicantFormValues: Array<LovInputValModel> | null;
  tncReadView: string;
  flow: string;
  journeyError: {
    errorCode: string | null;
    errorType: string | null;
  };
  clmFailed: boolean;
  showSecondaryIndustry: boolean;
  deleteRequest: boolean;
  journeyResetCount: number;
  stageApiCache: Record<string, { payloadKey: string; responseData: KeyWithAnyModel }>;
};

const initialState: StageSliceState = {
  stages: {},
  allPages: {},
  pages: [],
  forms: {},
  lov: {},
  userInput: {
    applicants: {},
  },
  conditionalFields: {
    newFields: {},
    removedFields: {},
  },
  currentStage: STAGES.INITIAL_STAGE,
  isThankYouStage: false,
  mandatoryFields: [],
  updatedStageInputs: [],
  error: {},
  errorCode: '',
  entityValue: 0,
  directorList: null,
  appRefNo: null,
  applicantNo: null,
  loaderStatus: LOADER.IDLE,
  signImage: '',
  verifyOtpStatus: true,
  directorDetails: {},
  directorFormInfo: null,
  applicantFormValues: null,
  tncReadView: '',
  flow: STORE_KEY.NEW,
  journeyError: {
    errorCode: null,
    errorType: null,
  },
  clmFailed: false,
  showSecondaryIndustry: false,
  deleteRequest: false,
  journeyResetCount:0,
  stageApiCache: {},
};
const stages = createSlice({
  name: 'stages',
  initialState,
  reducers: {
    setLov(state, action) {
      const lovDetails = action.payload;
      state.lov[lovDetails.lovName] = lovDetails.lovData;
    },
    getStage(state, action) {
      state['forms'] = action.payload;
    },
    setPages(state, action) {
      state['allPages'] = action.payload;
      state['pages'] = state.allPages.firstDirector;
    },
    setUserInput(state, action) {
      const stageDetails = action.payload;
      if (stageDetails.values === undefined) {
        delete state.userInput.applicants[stageDetails.payload];
      } else if (stageDetails.payload) {
        state.userInput.applicants[stageDetails.payload] = stageDetails.values;
      }
    },
    getMandatoryFields(state, action) {
      if (action.payload) {
        if (state.mandatoryFields && state.mandatoryFields.length > 0) {
          action.payload.forEach((item: string) => {
            if (!state.mandatoryFields.includes(item)) {
              state.mandatoryFields = state.mandatoryFields.concat(item);
            }
          });
        } else {
          state.mandatoryFields = action.payload;
        }
      } else {
        state.mandatoryFields = [];
      }
    },
    removeMandatoryFields(state, action) {
      const nonMandatoryField = action.payload;

      if (state.mandatoryFields) {
        nonMandatoryField.forEach((data: string) => {
          const position = Object.values(state.mandatoryFields).indexOf(data);
          if (position >= 0) {
            state.mandatoryFields.splice(position, 1);
          }
        });
      }
    },
    updateLastStageInput(state, action) {
      const stageId = action.payload;
      if (Object.keys(state.userInput).length > 0) {
        const obj = {
          stageId: stageId,
          applicants: state.userInput.applicants,
        };
        const isStageExits = state.updatedStageInputs.findIndex(
          (ref: KeyWithAnyModel) => ref && ref.stageId === obj.stageId
        );
        if (isStageExits > -1) {
          state.updatedStageInputs[isStageExits] = obj;
        } else {
          state.updatedStageInputs.push(obj);
        }
      }
    },
    getFieldError(state, action) {
      const newError = action.payload;
      if (newError) {
        state.error = newError.fieldName;
      } else {
        state.error = {};
      }
    },
    clearFieldErrors(state, action: PayloadAction<string[]>) {
      action.payload.forEach((fieldName) => {
        delete state.error[fieldName];
      });
    },
    setErrorCode(state, action) {
      state.errorCode = action.payload;
    },
    setCurrentStage(state, action) {
      state.currentStage = action.payload;
      state.isThankYouStage = action.payload === STAGES.THANK_YOU;
    },
    setGstMailingAddressValues(state, action: PayloadAction<string>) {
      state.stages[STORE_KEY.APPLICANTS] ??= {};
      state.stages[STORE_KEY.APPLICANTS][STAGES.GST_INFORMATION] ??= {};
      state.stages[STORE_KEY.APPLICANTS][STAGES.GST_INFORMATION].mailingAddressValues =
        action.payload;
    },
    setApplicantData(state, action) {
      const applicantData = action.payload;
      state.stages[STORE_KEY.APPLICANTS] ??= {};
      const currentData = state.stages[STORE_KEY.APPLICANTS][state.currentStage] || {};
      if (
        state.currentStage === STAGES.IDENTIFY_BUSINESS &&
        Array.isArray(applicantData.payload.gstLocations)
      ) {
        const previousInput = state.updatedStageInputs.find(
          (input: KeyWithAnyModel) => input.stageId === state.currentStage
        );
        const savedInput = {
          stageId: state.currentStage,
          gstLocationOptions:
            previousInput?.gstLocationOptions ??
            currentData.gstLocations ??
            applicantData.payload.gstLocations,
          applicants: {
            ...currentData,
            ...applicantData.payload,
            gstLocations: JSON.stringify({ gstLocations: applicantData.payload.gstLocations }),
          },
        };
        const savedIndex = state.updatedStageInputs.findIndex(
          (input: KeyWithAnyModel) => input.stageId === state.currentStage
        );
        if (savedIndex >= 0) {
          state.updatedStageInputs[savedIndex] = savedInput;
        } else {
          state.updatedStageInputs.push(savedInput);
        }
      }
      if (
        state.currentStage === STAGES.IDENTIFY_BUSINESS &&
        !Array.isArray(applicantData.payload.gstLocations)
      ) {
        const savedIndex = state.updatedStageInputs.findIndex(
          (input: KeyWithAnyModel) => input.stageId === state.currentStage
        );
        const previousInput = state.updatedStageInputs[savedIndex];
        const savedInput = {
          stageId: state.currentStage,
          gstLocationOptions: previousInput?.gstLocationOptions ?? currentData.gstLocations,
          applicants: {
            ...currentData,
            ...previousInput?.applicants,
            ...applicantData.payload,
            ...state.userInput.applicants,
          },
        };
        if (savedIndex >= 0) {
          state.updatedStageInputs[savedIndex] = savedInput;
        } else {
          state.updatedStageInputs.push(savedInput);
        }
      }
      state.stages[STORE_KEY.APPLICANTS][state.currentStage] = {
        ...currentData,
        ...applicantData.payload,
        ...(state.currentStage === STAGES.IDENTIFY_BUSINESS &&
        !Array.isArray(applicantData.payload.gstLocations)
          ? {
              ...state.updatedStageInputs.find(
                (input: KeyWithAnyModel) => input.stageId === state.currentStage
              )?.applicants,
              gstLocations: currentData.gstLocations,
            }
          : {}),
        ...(state.currentStage === STAGES.GST_INFORMATION
          ? {
              gstAddress: state.userInput.applicants.gstAddress ?? currentData.gstAddress,
              mailingAddress:
                state.userInput.applicants.mailingAddress ?? currentData.mailingAddress,
            }
          : {}),
      };
    },
    profileInformation(state, action) {
      const { [STORE_KEY.APPLICANTS]: applicantsKey, [STORE_KEY.QUESTIONNAIRE]: questionnaireKey } =
        action.payload;
      state.stages[STORE_KEY.APPLICANTS][STORE_KEY.SHARE_HOLDERS] = applicantsKey;
      state.stages[STORE_KEY.QUESTIONNAIRE] = questionnaireKey || {};
      state.stages[STORE_KEY.APPLICANTS][STORE_KEY.COMPANY] = {
        name: questionnaireKey.companyName,
        entityNo: questionnaireKey.entityNo,
        address: questionnaireKey.address,
      };
    },
    updateAppDetails(state, action) {
      const {
        [STORE_KEY.APPLICATION]: applicationKey,
        [STORE_KEY.APPLICANTS]: applicantsKey,
        [STORE_KEY.QUESTIONNAIRE]: questionnaireKey,
        [STORE_KEY.DIRECTORS]: directors,
      } = action.payload;
      state.stages[STORE_KEY.APPLICANTS][STORE_KEY.SHARE_HOLDERS] = applicantsKey;
      state.stages[STORE_KEY.APPLICATION] = {
        ...(state.stages[STORE_KEY.APPLICATION] || {}),
        ...applicationKey,
      };
      state.stages[STORE_KEY.DIRECTORS] = directors;
      state.stages[STORE_KEY.QUESTIONNAIRE] = questionnaireKey || {};
      state.flow = applicationKey.flow ?? state.flow;
      const resumeStage = applicationKey?.stage;
      if (typeof resumeStage === 'string' && resumeStage.trim()) {
        state.currentStage =
          Object.values(STAGES).find(
            (stage) => stage.toLowerCase() === resumeStage.trim().toLowerCase()
          ) ?? resumeStage.trim();
      }
      if (applicationKey.flow === STORE_KEY.OTHER_DIRECTOR) {
        state.pages = state.allPages.otherDirector;
      }
      if (directors?.length > 0) {
        // state.directorList = directors;

        const sortedApplicants: KeyWithAnyModel[] = [];

        // 1. Directors always have priority and preserve their sequence
        directors.forEach((directorName: string, index: number) => {
          const matchedApplicants = applicantsKey.filter(
            (applicant: KeyWithAnyModel) =>
              applicant.directorName?.trim().toLowerCase() === directorName.trim().toLowerCase()
          );

          if (matchedApplicants.length > 0) {
            // Existing applicant(s) for this director
            sortedApplicants.push(...matchedApplicants);
          } else {
            // Director doesn't exist in applicants, insert it here
            sortedApplicants.push({
              applicantNo: String(index + 1),
              directorName: directorName,
            });
          }
        });

        // 2. Append applicants that are NOT present in directors
        applicantsKey.forEach((applicant: KeyWithAnyModel) => {
          const existsInDirectors = directors.some(
            (directorName: string) =>
              directorName.trim().toLowerCase() === applicant.directorName?.trim().toLowerCase()
          );

          if (!existsInDirectors) {
            sortedApplicants.push(applicant);
          }
        });
        state.stages[STORE_KEY.APPLICANTS][STORE_KEY.SHARE_HOLDERS] = sortedApplicants;
        const directorList = JSON.parse(JSON.stringify(sortedApplicants ?? [])).map(
          (item: KeyWithAnyModel) => ({
            codeValue: item.directorName,
            codeDesc: item.directorName,
            checked: item.other ? true : false,
            collapse: false,
            disabled: item.other ? true : false,
            editMode: item.other ? true : false,
            error: false,
            save: item.other ? true : false,
            manualApplicant: item.other === 'Y' ? true : false,
            applicantNo: item.applicantNo,
          })
        );
        state.directorList = directorList;
      } else {
        state.directorList = [];
      }
    },
    clearUserInput(state, action) {
      const stageDetails = action.payload;
      state.userInput.applicants = stageDetails.payload;
    },
    removeAddToggleField(state, action) {
      const stageId = action.payload;
      if (Object.keys(state.userInput).length > 0) {
        stageId.removeFields.forEach((remove: string) => {
          delete state.userInput.applicants[remove];
        });
        stageId.newFields.forEach((add: string) => {
          state.userInput.applicants[add] = stageId.value || state.userInput.applicants[add];
        });
      }
      stageId.removeFields.forEach((remove: string) => {
        state.conditionalFields.removedFields[remove] = '';
        delete state.conditionalFields.newFields[remove];
      });
      stageId.newFields.forEach((add: string) => {
        state.conditionalFields.newFields[add] = stageId.value;
      });
    },
    setEntityValue(state) {
      state.entityValue += 1;
    },
    updateEntityDetails(state, action) {
      const entityDetails = action.payload;
      state.stages[STORE_KEY.APPLICANTS][STAGES.IDENTIFY_BUSINESS] = entityDetails;
      state.userInput.applicants = {
        ...(state.userInput.applicants || {}),
        ...entityDetails,
      };
      state['pages'] = state['pages'].filter((page: string) => page !== STAGES.ENTITY_SEARCH);
    },
    resetNewAndOldFields(state) {
      state.conditionalFields.newFields = {};
      state.conditionalFields.removedFields = {};
    },
    updateAppRefNo(state, action) {
      const generateResponse = action.payload;
      state.appRefNo = generateResponse.uwxReference;
      state.applicantNo = generateResponse.activeApplicantNo;

      if (!state.stages[STORE_KEY.APPLICANTS][state.currentStage]) {
        state.stages[STORE_KEY.APPLICANTS][state.currentStage] = {};
      }
      state.stages[STORE_KEY.APPLICANTS][state.currentStage]['response'] = generateResponse;
    },
    updateLoaderStatus(state, action) {
      state.loaderStatus = action.payload;
    },
    setCameraImage(state, action) {
      state.signImage = action.payload;
    },
    updateVerifyOtpStatus(state, action) {
      state.verifyOtpStatus = action.payload;
    },
    identifyApplicantDetails(state, action) {
      const { stageName, value } = action.payload;
      state.stages[STORE_KEY.APPLICANTS] ??= {};
      state.stages[STORE_KEY.APPLICANTS][stageName] = value;

      if (value.directors?.length > 0) {
        const directors = JSON.parse(JSON.stringify(value.directors ?? [])).map(
          (item: string, index: number) => ({
            codeValue: item,
            codeDesc: item,
            checked: false,
            collapse: false,
            disabled: false,
            editMode: false,
            error: false,
            save: false,
            manualApplicant: false,
            applicantNo: index + 1,
          })
        );
        state.directorList = directors;
      } else {
        state.directorList = [];
      }
    },
    updateDirectorFormInfo(state, action) {
      state.directorFormInfo = action.payload;
    },
    saveApplicantFormDetails(state, action) {
      const request = action.payload;
      if (!state.applicantFormValues) {
        state.applicantFormValues = [];
      }
      if (state.applicantFormValues.length > 0) {
        const fIndex = state.applicantFormValues.findIndex(
          (item) => item.applicantNo === request.applicantNo
        );

        if (fIndex > -1) {
          state.applicantFormValues[fIndex] = request;
        } else {
          state.applicantFormValues.push(request);
        }
      } else {
        state.applicantFormValues.push(request);
      }
    },
    updateDirectorInfo(state, action) {
      const { currentSelection, userInput } = action.payload;
      if (!state.directorFormInfo) {
        return;
      }
      const fIndex = state.directorFormInfo.findIndex(
        (item) => item.applicantNo === currentSelection.applicantNo
      );
      if (fIndex > -1) {
        state.directorFormInfo[fIndex].codeValue = userInput.name;
        state.directorFormInfo[fIndex].codeDesc = userInput.name;
        state.directorFormInfo[fIndex].checked = true;
        state.directorFormInfo[fIndex].disabled = true;
        state.directorFormInfo[fIndex].editMode = true;
        state.directorFormInfo[fIndex].collapse = false;
        state.directorFormInfo[fIndex].save = true;

        state.directorList = state.directorFormInfo;
      }
    },
    saveDirectorInfo(state, action) {
      const { activeDirector, request } = action.payload;
      if (!state.stages[STORE_KEY.APPLICANTS][state.currentStage]) {
        state.stages[STORE_KEY.APPLICANTS][state.currentStage] = {};
      }
      const applicantKey = () => {
        let keyValue: number;
        if (activeDirector) {
          keyValue = activeDirector.applicantNo;
        } else {
          if (!state.directorList) {
            state.directorList = [];
          }
          keyValue = state.directorList.length + 1;
        }
        return `applicant_` + keyValue;
      };
      state.stages[STORE_KEY.APPLICANTS][state.currentStage][applicantKey()] = request;
    },

    updateTncReadView(state, action) {
      state.tncReadView = action.payload;
    },
    updateSecondaryIndustry(state, action) {
      state.showSecondaryIndustry = action.payload;
    },
    addNewDirector(state, action) {
      const directorName = action.payload;
      if (!state.directorList) {
        state.directorList = [];
      }
      state.directorList.push({
        codeValue: directorName,
        codeDesc: directorName,
        checked: true,
        collapse: false,
        disabled: false,
        editMode: true,
        error: false,
        save: true,
        manualApplicant: true,
        applicantNo: state.directorList.length + 1,
      });
    },
    deleteDirector(state, action) {
      if (state.directorList) {
        state.directorList = state.directorList.filter(
          (item) => item.applicantNo !== action.payload.applicantNo
        );
        state.deleteRequest = true;
      }
      if (
        state.stages[STORE_KEY.APPLICANTS] &&
        state.stages[STORE_KEY.APPLICANTS][state.currentStage]
      ) {
        const applicantKey = `applicant_` + action.payload.applicantNo;
        delete state.stages[STORE_KEY.APPLICANTS][state.currentStage][applicantKey];
      }
      if (state.directorFormInfo) {
        state.directorFormInfo = state.directorFormInfo.filter(
          (item) => item.applicantNo !== action.payload.applicantNo
        );
      }
      if (state.applicantFormValues) {
        state.applicantFormValues = state.applicantFormValues.filter(
          (item) => item.applicantNo !== action.payload.applicantNo
        );
      }
      // delete userinputs & stages aplicants
    },

    updateJouneryStatus(state, action) {
      const { errorCode, errorType } = action.payload;
      state.journeyError.errorCode = errorCode;
      state.journeyError.errorType = errorType;
    },
    setClmFailure(state, action) {
      state.clmFailed = action.payload;
    },
    setStageApiCache(
      state,
      action: PayloadAction<{ stage: string; payloadKey: string; responseData: KeyWithAnyModel }>
    ) {
      const { stage, payloadKey, responseData } = action.payload;
      state.stageApiCache[stage] = { payloadKey, responseData };
    },
    /* Clears the user-entered applicants values; the current stage and config are kept. */
    resetStore: (state) => ({
      ...initialState,
      stages: { [STORE_KEY.APPLICANTS]: {} },
      journeyResetCount: state.journeyResetCount + 1,
      currentStage: STAGES.CONTACT,
      forms: state.forms,
      allPages: state.allPages,
      pages: state.allPages.firstDirector ?? [],
      lov: state.lov,
    }),
  },
});

export const stagesAction = stages.actions;

export default stages;
