import type { KeyWithAnyModel, StoreModel } from '../../model/common-model';
import { FOOTER } from '../../assets/lang/en/json/labelName.json';
import { CurvedButton } from 'sc-nitro-ui-web';
import { TrustPoint } from 'sc-nitro-icons';
import './footer.scss';
import { useDispatch, useSelector } from 'react-redux';
import { STAGES, STORE_KEY, FORM_VALID } from '../../assets/lang/en/json/constants.json';
import { stagesAction } from '../../store/stage-sclice';
import { selectCurrentStageValidation } from '../../store/stage-validation.selectors';
import { composeStageNavigationValidation } from '../../utils/stage-validation';
import { resetStore } from '../../store/store';

const Footer = (props: KeyWithAnyModel) => {
  const { ctaLabel, isPending, validateNxt, isThankYouStage } = props;
  const dispatch = useDispatch();
  const {
    currentStage: currentStages,
    flow,
    error,
  } = useSelector((state: StoreModel) => state.stages);
  const stageValidation = useSelector(selectCurrentStageValidation);
  const navigationValidation = composeStageNavigationValidation(
    stageValidation,
    validateNxt === FORM_VALID
  );
  const showValidStyle = navigationValidation.isValid || isThankYouStage;
  const isContinueDisabled = isPending || navigationValidation.disableContinue;

  const handleContinue = (event: React.MouseEvent<HTMLButtonElement>) => {
    /* Thank you page: "Got it" redirects the user back to the contact page. */
    if (currentStages === STAGES.THANK_YOU) {
      dispatch(resetStore());
      return;
    }
    if (!navigationValidation.blockSubmit) return;
    event.preventDefault();
    dispatch(
      stagesAction.getFieldError({ fieldName: { ...error, ...stageValidation.blockingErrors } })
    );
  };

  return (
    <footer className="footer" role="contentinfo" aria-label="Form navigation">
      <div className="footer__cta-container">
        {currentStages === STAGES.REVIEW && flow === STORE_KEY.OTHER_DIRECTOR && (
          <CurvedButton
            iconColor={`var(--nitro-forms-blue-dark-2-90)`}
            leftIcon={<TrustPoint />}
            size="small"
            buttonType="submit"
            form="casa-form"
            variant={`lightSecondary`}
            isLoading={isPending}
            isDisabled={isPending}
            className="footer__cta-container__reject-button"
          >
            {FOOTER.REJECT}
          </CurvedButton>
        )}
        <CurvedButton
          iconColor={showValidStyle ? 'var(--sc-white-main)' : 'var(--in-blue-light)'}
          leftIcon={<TrustPoint />}
          size="large"
          buttonType="submit"
          form="casa-form"
          variant={showValidStyle ? 'lightPrimary' : 'overlayScroll'}
          isLoading={isPending}
          isDisabled={isContinueDisabled}
          onClick={handleContinue}
        >
          {ctaLabel}
        </CurvedButton>
      </div>
    </footer>
  );
};

export default Footer;
