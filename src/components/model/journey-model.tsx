import { useCallback } from 'react';
import { CurvedButton, Dialog } from 'sc-nitro-ui-web';
import { hardStop } from '../../assets/lang/en/json/journeyErrors.json';
import { JOURNEY_MODEL } from '../../assets/lang/en/json/constants.json';
import { CommonError, TrustPoint } from 'sc-nitro-icons';

type JourneyError = {
  errorCode: string | null;
  errorType: string | null;
};

const renderFooterElement = (
  isHardStop: boolean,
  isRetry: boolean,
  isRetryHardStop: boolean,
  exitFun: () => void
) => (
  <>
    {(isHardStop || isRetryHardStop) && (
      <CurvedButton
        variant="overlayPrimary"
        onClick={exitFun}
        iconColor="var(--nitro-core-sc-white-main)"
        leftIcon={<TrustPoint />}
      >
        {JOURNEY_MODEL.OK}
      </CurvedButton>
    )}
    {isRetry && (
      <>
        <CurvedButton
          variant="overlaySecondary"
          onClick={exitFun}
          iconColor="var(--nitro-core-sc-white-main)"
          leftIcon={<TrustPoint />}
        >
          {JOURNEY_MODEL.TRY_AGAIN}
        </CurvedButton>
        <CurvedButton
          variant="overlayPrimary"
          onClick={exitFun}
          iconColor="var(--nitro-core-sc-white-main)"
          leftIcon={<TrustPoint />}
        >
          {JOURNEY_MODEL.CONTINUE}
        </CurvedButton>
      </>
    )}
  </>
);

const JourneyModel = ({ journeyError }: { journeyError: JourneyError }) => {
  const isHardStop =
    journeyError.errorCode === JOURNEY_MODEL.HARD_STOP &&
    journeyError.errorType === JOURNEY_MODEL.HARD_STOP;
  const isRetry =
    journeyError.errorCode === JOURNEY_MODEL.RETRY &&
    journeyError.errorType === JOURNEY_MODEL.RETRY;
  const isRetryHardStop =
    journeyError.errorCode === JOURNEY_MODEL.RETRY_HARD_STOP &&
    journeyError.errorType === JOURNEY_MODEL.RETRY_HARD_STOP;

  const exitFun = useCallback(() => {
    window.location.href = `${import.meta.env.VITE_SC_URL}`;
  }, []);

  if (!journeyError.errorCode || !journeyError.errorType) {
    return null;
  }

  return (
    <>
      <Dialog
        customFooter={renderFooterElement(isHardStop, isRetry, isRetryHardStop, exitFun)}
        appendToRoot={false}
        backAriaLabel={JOURNEY_MODEL.GO_BACK}
        closeOnClickOverlay={false}
        content={isHardStop ? hardStop.desc : ''}
        dialogAriaLabel="Dialog"
        icon={<CommonError />}
        dialogClassName=""
        enableKeyboardNavigation={false}
        isOpen
        isSmallIcon={false}
        messageCodeText=""
        overlayClassName=""
        parseTextAsHTML={false}
        prefixClassName=""
        showBack={false}
        title={isHardStop ? hardStop.title : ''}
      />
    </>
  );
};

export default JourneyModel;
