import { Fragment, useMemo, useEffect, useState } from 'react';
import Header from '../components/header/header';
import { fetchApiData } from '../utils/api';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch } from '../store/store';
import { getFormConfig } from '../utils/formconfig';
import LandingPage from './landing-page';
import './module-route.scss';
import { stagesAction } from '../store/stage-sclice';
import { STAGES, LOADER, JOURNEY_MODEL } from '../assets/lang/en/json/constants.json';
import JourneyModel from '../components/model/journey-model';
import { FormLayout, PageLayout } from 'sc-nitro-ui-web';
import Loader, { type Loader__VisibleStatus } from '../components/loader/loader';
import type { StoreModel } from '../model/common-model';
import CustomHeader from '../components/custom-header/custom-header';

const ModuleRoute = () => {
  const dispatch = useDispatch<AppDispatch>();

  /*
   * Maintains local stage bootstrapping flag for initial render gating.
   * UI is shown only after forms and pages are loaded.
   */
  const [currentStage, setCurrentStage] = useState<string | null>(null);

  /**
   * Reads the current stage and available pages from the Redux store.
   */
  const { pages, currentStage: staged } = useSelector((state: StoreModel) => state.stages);

  /**
   * Hook useSelector
   * Reads the pre-computed thank-you stage flag from Redux instead of
   * recalculating it on every render.
   */
  const isThankYouStage = useSelector((state: StoreModel) => state.stages.isThankYouStage);

  /*
   * Calculates progress percentage from current stage index.
   * Used by form layout progress indicator.
   */
  const progressPercent = useMemo(() => {
    if (isThankYouStage) {
      return 0;
    }
    const stageIndex = pages.findIndex((page: string) => page === staged);
    return Math.ceil(((stageIndex + 1) / pages.length) * 100);
  }, [pages, staged, isThankYouStage]);

  /**
   * Reads the loader status and journey error from the Redux store.
   */
  const loaderStatus = useSelector((state: StoreModel) => state?.stages?.loaderStatus);

  /**
   * Reads the journey error object from the Redux store.
   */
  const journeyError = useSelector((state: StoreModel) => state?.stages?.journeyError);

  /*
   * Fetches form metadata on mount and initializes stage configuration.
   * Stores forms and stage list in Redux after successful response.
   */
  useEffect(() => {
    fetchApiData(dispatch, {
      name: 'forms',
      payload: { uwxReference: 'INSME20260429123456' },
    }).then((data) => {
      if (data) {
        setCurrentStage(STAGES.INITIAL_STAGE);
        dispatch(getFormConfig(data.forms));
        dispatch(stagesAction.setPages(data.stages));
      }
    });
  }, [dispatch]);

  /*
   * Normalizes loader status back to idle after terminal states.
   * Keeps success/error indicator visible briefly before reset.
   */
  useEffect(() => {
    if ([LOADER.SUCCESS, LOADER.ERROR].includes(loaderStatus)) {
      dispatch(stagesAction.updateLoaderStatus(LOADER.SUCCESS));
    }
  }, [loaderStatus, dispatch]);

  return (
    <>
      {journeyError.errorCode === JOURNEY_MODEL.HARD_STOP &&
        journeyError.errorType === JOURNEY_MODEL.HARD_STOP && (
          <JourneyModel journeyError={journeyError} />
        )}
      {currentStage && (
        <PageLayout variant="gradient" className={isThankYouStage ? 'page-layout-thankyou' : ''}>
          <FormLayout
            className={isThankYouStage ? 'form-layout-thankyou' : ''}
            content={{
              progressPercent,
            }}
            header={{
              customContent: <CustomHeader />,
              enableLeadingButton: false,
              enableTrailingButton: false,
              leadingAction: function dJ() {},
            }}
          >
            {[LOADER.PENDING, LOADER.SUCCESS, LOADER.ERROR].includes(loaderStatus) && (
              <Loader status={loaderStatus as Loader__VisibleStatus} />
            )}
            {loaderStatus === LOADER.IDLE && (
              <Fragment>
                <Header />
                <LandingPage />
              </Fragment>
            )}
          </FormLayout>
        </PageLayout>
      )}
    </>
  );
};

export default ModuleRoute;
