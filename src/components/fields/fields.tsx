import { useActionState, useState, useMemo, useEffect, useRef } from 'react';
import type { ChangeEvent } from 'react';
import { submitApiHandler } from '../../services/submit-service';
import { loadGstAddresses } from '../../services/gst-service';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch } from '../../store/store';
import renderComponent from '../renderer/renderer';
import { stageFields } from '../../utils/stageFIelds';
import type {
  KeyWithAnyModel,
  KeyStringModel,
  StoreModel,
  FieldsetModel,
} from '../../model/common-model';
import { stagesAction } from '../../store/stage-sclice';
import { checkStageInput } from '../../utils/checkStageInput';
import Footer from '../footer/footer';
import { nextStageFun } from '../../utils/nextStage';
import OtpModel from '../model/otp-model';
import {
  STAGES,
  FORM_INVALID,
  FORM_VALID,
  CONTACT_OTP_KEY,
  NOTICE_MODEL_KEY,
  LOADER,
  STORE_KEY,
  REVIEW_EDIT_ICON_SIZE,
} from '../../assets/lang/en/json/constants.json';
import { FOOTER, THANK_YOU } from '../../assets/lang/en/json/labelName.json';
import NoticeModel from '../notice-model/notice-model';
import { generatePayload } from '../../utils/generatePayload';
import { updateResponseToStore } from '../../utils/updateResponseToStore';
import { moveToNextStage } from '../../utils/findNextStage';
import { isSoleProprietorship } from '../../utils/isSoleProprietorship';
import { getUrl } from '../../utils/common';
import { Pencil } from 'sc-nitro-icons';
import { getReviewEditStage } from '../../utils/reviewEditSection';

type OverlayState = {
  contactOtp: boolean;
  businessOtp: boolean;
};

const Fields = (props: KeyWithAnyModel) => {
  /**
   * Redux dispatch helper typed with app-level dispatch signature.
   * Used by all action creators and async thunks in this component.
   */
  const dispatch = useDispatch<AppDispatch>();

  /**
   * Hook: useState
   * Stores only user-entered overrides for mandatory inputs.
   * Derived defaults are computed separately via memoized selectors.
   */
  const [inputOverrides, setInputOverrides] = useState<KeyWithAnyModel>({});

  /**
   * Hook: useState
   * Tracks native form validity to gate footer navigation state.
   */
  const [isFormValid, setIsFormValid] = useState<boolean>(true);

  /**
   * Hook: useState
   * Controls visibility of business/contact OTP overlays.
   */
  const [overlay, setOverlay] = useState<OverlayState>({
    contactOtp: false,
    businessOtp: false,
  });

  /**
   * Hook: useRef
   * Holds a stable reference to the form element for future imperative access.
   */
  const formRef = useRef<HTMLFormElement>(null);

  /**
   * Hook: useSelector
   * Reads the active mandatory field list from Redux stage state.
   */
  const mandatoryFieldSelector = useSelector((state: StoreModel) => state.stages.mandatoryFields);

  /**
   * Hook: useSelector
   * Reads the current stage identifier for stage-aware branching.
   */
  const flowFieldSelector = useSelector((state: StoreModel) => state.stages.flow);

  /**
   * Hook: useSelector
   * Reads persisted stage payload data used for pre-filling fields.
   */
  const stageSelector = useSelector((state: StoreModel) => state.stages.stages);

  /**
   * Hook: useSelector
   * Reads in-progress user input map from Redux.
   */
  const userInputSelector = useSelector((state: StoreModel) => state.stages.userInput);

  /**
   * Hook: useSelector
   * Reads the current stage identifier for stage-aware branching.
   */
  const currentStages = useSelector((state: StoreModel) => state.stages.currentStage);

  const isSolePropThankYou = () => isSoleProprietorship(stageSelector);

  /**
   * Hook: useSelector
   * Reads form metadata keyed by stage.
   */
  const formsSelector = useSelector((state: StoreModel) => state.stages.forms);

  /**
   * Hook: useSelector
   * Reads page metadata keyed by stage.
   */
  const conditionalFieldSelector = useSelector(
    (state: StoreModel) => state.stages.conditionalFields
  );

  /**
   * Hook: useSelector
   * Reads application reference number for transaction-stage APIs.
   */
  const appRefNumber = useSelector((state: StoreModel) => state.stages.appRefNo);

  /**
   * Hook: useSelector
   * Reads the pre-computed thank-you stage flag from Redux.
   */
  const isThankYouStage = useSelector((state: StoreModel) => state.stages.isThankYouStage);

  /**
   * CTA label for the footer button, derived from current stage.
   * @returns CTA label for the footer button, derived from current stage.
   */
  const ctaLabel = () => {
    if (isThankYouStage) {
      return FOOTER.GOT_IT;
    } else if (
      (flowFieldSelector === STORE_KEY.OTHER_DIRECTOR && currentStages === STAGES.REVIEW) ||
      currentStages === STAGES.ACKNOWLEDGEMENT
    ) {
      return FOOTER.ACCEPT_AND_CONTINUE;
    } else if (currentStages === STAGES.ENTITY_SEARCH) {
      return FOOTER.SEARCH;
    } else {
      return FOOTER.CONTINUE;
    }
  };

  /**
   * Hook: useMemo
   * Deep clones incoming form fields, clears staged user input,
   * and computes stage-aware field structure for rendering.
   */
  const fields = useMemo(() => {
    const fieldData = JSON.parse(JSON.stringify({ ...props.formFields }));
    return stageFields(fieldData.fields, currentStages);
  }, [props.formFields, currentStages]);

  useEffect(() => {
    dispatch(
      stagesAction.clearUserInput({
        payload: {},
      })
    );
  }, [dispatch, props.formFields, currentStages]);

  /**
   * Hook: useMemo
   * Collects mandatory field names from base stage sections and conditional fields.
   * De-duplicates names so validators operate on a stable unique list.
   */
  const mandatoryFields = useMemo(() => {
    const stageFieldList = fields?.fields ?? [];
    const nextMandatoryFields: Array<string> = [];

    stageFieldList.forEach((section: FieldsetModel) => {
      section.fields.forEach((field: KeyWithAnyModel) => {
        if (field.mandatory === 'Y') {
          nextMandatoryFields.push(field.fieldName);
        }
      });
    });

    const stageConditionalFields = formsSelector[currentStages] || [];
    const enabledConditionalFieldNames = new Set(
      Object.keys(conditionalFieldSelector?.newFields || {})
    );

    stageConditionalFields.forEach((field: KeyWithAnyModel) => {
      if (!enabledConditionalFieldNames.has(field.fieldName)) {
        return;
      }

      // Fallback: treat active conditional fields as required when stage metadata misses `mandatory`.
      if (field.mandatory === 'Y' || field.mandatory === undefined) {
        nextMandatoryFields.push(field.fieldName);
      }
    });

    return Array.from(new Set(nextMandatoryFields));
  }, [fields, formsSelector, currentStages, conditionalFieldSelector]);

  /**
   * Hook: useMemo
   * Builds mandatory input defaults from stage cache and Redux user input.
   * Produces the baseline object that can later be overridden by local edits.
   */
  const derivedMandatoryInputs = useMemo(() => {
    const value: KeyStringModel = {};
    const stageApplicant = checkStageInput(currentStages);
    const applicantDetails = stageSelector?.applicants?.[currentStages] || {};
    const userApplicants = userInputSelector.applicants || {};

    mandatoryFields.forEach((fieldName: string) => {
      const logicalFieldVal = applicantDetails[fieldName] || applicantDetails?.company?.[fieldName];

      if (stageApplicant) {
        value[fieldName] = stageApplicant.applicants[fieldName];
      } else if (logicalFieldVal) {
        value[fieldName] = logicalFieldVal;
      } else if (userApplicants[fieldName]) {
        value[fieldName] = userApplicants[fieldName];
      } else {
        value[fieldName] = '';
      }
    });

    return value;
  }, [currentStages, mandatoryFields, stageSelector, userInputSelector.applicants]);

  /**
   * Hook: useMemo
   * Merges baseline mandatory values with user overrides.
   * This combined map is the source used for validation and submit checks.
   */
  const userInputs = useMemo(
    () => ({ ...derivedMandatoryInputs, ...inputOverrides }),
    [derivedMandatoryInputs, inputOverrides]
  );

  /**
   * Builds a map of mandatory fields that are still invalid.
   * Used before submit to show field-level validation errors.
   */
  const getInvalidMandatoryInputs = (inputs: KeyWithAnyModel) => {
    return Object.keys(inputs).reduce((acc: KeyWithAnyModel, key) => {
      if (mandatoryFieldSelector.includes(key) && !inputs[key]) {
        acc[key] = inputs[key];
      }
      return acc;
    }, {});
  };

  const invalidInput = Object.keys(getInvalidMandatoryInputs(userInputs)).length > 0;

  /**
   * Computes footer navigation validity from mandatory completeness and form validity.
   * Uses FORM_VALID/FORM_INVALID constants consumed by the footer component.
   */
  const isRequiredValid =
    (mandatoryFieldSelector.length > 0 && isFormValid && !invalidInput) ||
      currentStages === STAGES.REVIEW
      ? FORM_VALID
      : FORM_INVALID;

  /**
   * Opens the requested overlay when the current stage matches.
   * Keeps overlay changes centralized for submit transitions.
   */
  const setOverlayByStage = (stage: string, key: 'businessOtp' | 'contactOtp') => {
    if (currentStages === stage) {
      setOverlay((prev) => ({ ...prev, [key]: true }));
    }
  };

  /**
   * Handles the extra director fetch required after transaction stage.
   * Also updates loader state around this secondary API call.
   */
  const submitTransactionStage = async () => {
    dispatch(stagesAction.updateLoaderStatus(LOADER.PENDING));
    const responseRes = await submitApiHandler(dispatch, {
      name: STAGES.DIRECTOR,
      payload: { uwxReference: appRefNumber },
    });
    if (responseRes) {
      dispatch(
        stagesAction.identifyApplicantDetails({
          stageName: 'identifyApplicantResponse',
          value: responseRes,
        })
      );
      dispatch(stagesAction.updateLoaderStatus(LOADER.SUCCESS));
    }
    return responseRes;
  };

  /**
   * Resets both inner form container scroll and window scroll.
   * Ensures the next stage starts from the top of the page.
   */
  const resetFormScroll = () => {
    const main = document.getElementsByClassName('nitro-ui__FormLayout-module__contentContainer');
    if (main[0]) {
      main[0]['scrollTop'] = 0;
    }
    window.scroll(0, 0);
  };

  /**
   * Main form submit workflow:
   * validates mandatory inputs, submits stage payload, applies transitions,
   * and executes stage-specific post-submit actions.
   */
  const submitStageData = async (formData: FormData) => {
    console.log('storeinfo', getUrl.getStages());
    if (!userInputSelector?.applicants) {
      return null;
    }

    const invalidInputs = getInvalidMandatoryInputs(userInputs);
    if (Object.keys(invalidInputs).length > 0) {
      dispatch(stagesAction.getFieldError({ fieldName: invalidInputs }));
      return null;
    }

    const payload = generatePayload(formData, userInputSelector.applicants, currentStages);

    if (currentStages === STAGES.TRANSACTION) {
      payload.transactionDetails = userInputSelector.applicants.transactionDetails;
    }
    if (currentStages !== STAGES.DOCUMENT_UPLOAD) {
      dispatch(stagesAction.setApplicantData({ payload }));
    }

    const nextStage = nextStageFun(currentStages);
    const responseData = await submitApiHandler(dispatch, { name: currentStages, payload });
    if (!responseData) {
      return null;
    }

    updateResponseToStore(responseData, currentStages, dispatch);
    if (nextStage === STAGES.GST_INFORMATION) {
      await loadGstAddresses(dispatch);
    }
    setOverlayByStage(STAGES.IDENTIFY_BUSINESS, 'businessOtp');
    await moveToNextStage(nextStage, currentStages, formsSelector, dispatch);
    setOverlayByStage(STAGES.CONTACT, 'contactOtp');

    if (currentStages === STAGES.TRANSACTION) {
      return submitTransactionStage();
    }

    resetFormScroll();
    return responseData;
  };

  /**
   * Hook: useActionState
   * Handles form action submission and tracks async submit state
   * (`dispatchAction` and `isPending`).
   */
  /**
   * Stage that started the running submit.
   * Set in onSubmit (outside the action transition), so it is applied immediately.
   * Pending is only shown on that same stage (Back / reset moves to another stage).
   */

  const [, dispatchAction, isActionPending] = useActionState(
    async (_previousState: unknown, formData: FormData) => submitStageData(formData),
    null
  );

  /**
   * Stage on which the current submit started. Captured when pending begins,
   * so the button is disabled only on that stage (Back hides it).
   */
  const [pendingStage, setPendingStage] = useState<string | null>(null);

  if (isActionPending && !pendingStage) {
    setPendingStage(currentStages);
  }
  if (!isActionPending && pendingStage) {
    setPendingStage(null);
  }

  const isPending = isActionPending && pendingStage === currentStages;

  /**
   * Hook: useEffect
   * Updates the mandatory field list in Redux when the computed field set changes.
   */
  useEffect(() => {
    dispatch(stagesAction.getMandatoryFields(null));
    if (mandatoryFields.length > 0) {
      dispatch(stagesAction.getMandatoryFields(mandatoryFields));
    }
  }, [dispatch, mandatoryFields]);

  /**
   * Handles value changes from child field renderers.
   * Tracks only mandatory fields in local user input state.
   */
  const handleCallback = (fieldProps: KeyWithAnyModel, childData: string | number) => {
    if (mandatoryFieldSelector && mandatoryFieldSelector.indexOf(fieldProps.fieldName) !== -1) {
      setInputOverrides((prevUser: KeyStringModel) => ({
        ...prevUser,
        [fieldProps.fieldName]: childData,
      }));
    }
  };

  /**
   * Pushes per-field value updates into Redux user input state.
   */
  const handleFieldDispatch = (fieldName: string, childData: string | number) => {
    dispatch(stagesAction.setUserInput({ payload: fieldName, values: childData }));
  };

  /**
   * Updates form validity based on native form validation state.
   */
  const validateForm = (e: ChangeEvent<HTMLFormElement>) => {
    const isValid = Boolean(e.currentTarget && e.currentTarget.checkValidity());
    setIsFormValid(isValid);
  };

  /**
   * Handles close actions for notice/contact OTP overlays.
   */
  const handleButtonFun = (data: string) => {
    if (data === NOTICE_MODEL_KEY) {
      setOverlay((prev) => ({ ...prev, businessOtp: false, contactOtp: false }));
    } else if (data === CONTACT_OTP_KEY) {
      setOverlay((prev) => ({ ...prev, contactOtp: false }));
    }
  };

  /**
   * Handles successful contact OTP flow and advances to next stage.
   */
  const handleOtpSuccess = () => {
    setOverlay((prev) => ({ ...prev, contactOtp: false }));
    const getFlow = getUrl.getStages()?.flow;
    if (getFlow !== STORE_KEY.RESUME) {
      const nextStage = nextStageFun(currentStages);
      dispatch(stagesAction.setCurrentStage(nextStage));
    }
  };

  /**
   * Navigates away from review back to the stage that owns the clicked section,
   * so the user can edit that section's fields directly.
   */
  const handleEditSection = (fieldSetName: string) => {
    const targetStage = getReviewEditStage(fieldSetName);
    if (targetStage) {
      dispatch(stagesAction.setCurrentStage(targetStage));
    }
  };

  return (
    <div>
      <form
        ref={formRef}
        onChange={validateForm}
        id="casa-form"
        action={dispatchAction}
        noValidate
        aria-label="Application form"
      >
        {fields?.['fields']?.map((currentSection: KeyWithAnyModel) => {
          return (
            <div key={currentSection['field_set_name']}>
              {currentSection['field_set_name'] && currentSection['fields'].length > 0 && (
                <div className="field__group">
                  {currentStages === STAGES.REVIEW &&
                    flowFieldSelector !== STORE_KEY.OTHER_DIRECTOR && (
                      <Pencil
                        className="field__group-edit-icon"
                        width={REVIEW_EDIT_ICON_SIZE}
                        height={REVIEW_EDIT_ICON_SIZE}
                        onClick={() => handleEditSection(currentSection['field_set_name'])}
                      />
                    )}
                  {currentSection['field_set_name'].trim() !== '' &&
                    currentSection['fields'][0].field_set !== 'No' && (
                      <div
                        aria-details={currentSection['field_set_name']}
                        className={
                          currentStages !== STAGES.DOCUMENT_UPLOAD
                            ? 'stage-header'
                            : 'stage-header stage-header--documentUpload'
                        }
                      >
                        {(() => {
                          if (currentStages !== STAGES.THANK_YOU) {
                            return currentSection['field_set_name'];
                          } else if (flowFieldSelector === STORE_KEY.OTHER_DIRECTOR) {
                            return THANK_YOU.SECOND_DIRECTOR_TITLE;
                          } else if (isSolePropThankYou()) {
                            return THANK_YOU.SOLE_PROP_TITLE;
                          } else {
                            return THANK_YOU.FIRST_DIRECTOR_TITLE;
                          }
                        })()}
                      </div>
                    )}
                  {currentSection['field_set_sub_label'] && (
                    <div className="stage-header__sub-label">
                      {currentSection['field_set_sub_label']}
                    </div>
                  )}
                  {currentSection['fields'].map((currentSectionDetails: KeyWithAnyModel) => {
                    return renderComponent(
                      currentSectionDetails,
                      handleCallback,
                      handleFieldDispatch
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </form>
      <Footer
        validateNxt={isRequiredValid}
        isPending={isPending}
        isThankYouStage={isThankYouStage}
        ctaLabel={ctaLabel()}
      />

      {overlay.contactOtp && (
        <OtpModel
          name="contactOtp"
          handlebuttonClick={handleButtonFun}
          onSuccess={handleOtpSuccess}
        />
      )}

      {overlay.businessOtp && (
        <NoticeModel modelName={overlay} handlebuttonClick={handleButtonFun} />
      )}
    </div>
  );
};

export default Fields;
