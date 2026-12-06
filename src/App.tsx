import { Suspense, useEffect, useRef, useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './routes';
import './App.scss';
import { BROWSER_INFO, STAGES } from './assets/lang/en/json/constants.json';
import { useDispatch, useSelector } from 'react-redux';
import type { KeyWithAnyModel, StoreModel } from './model/common-model';
import type { AppDispatch } from './store/store';
import { authAction } from './store/auth-slice';
import ActivityDetectorModule from 'react-activity-detector';
import NoticeModel from './components/notice-model/notice-model';
import { scheduleTokenRefresh } from './services/authguard-service';

const ActivityDetector =
  (ActivityDetectorModule as unknown as { default?: typeof ActivityDetectorModule }).default ??
  ActivityDetectorModule;

const App = () => {
  /**
   * Ref to track if the browser history is being restored to prevent triggering the close confirmation multiple times.
   */
  const restoringHistory = useRef(false);
  const isRedirecting = useRef(false);
  const { currentStage: staged } = useSelector((state: StoreModel) => state.stages);
  const dispatch = useDispatch<AppDispatch>();
  const [isIdle, setIsIdle] = useState(false);
  const [quitTimerId, setQuitTimerId] = useState<ReturnType<typeof setTimeout> | null>(null);
  const appRefNo = useSelector((state: KeyWithAnyModel) => state.stages.appRefNo);
  const activateTimeDetector = staged !== STAGES.THANK_YOU;
  const canRefreshToken = useSelector((state: KeyWithAnyModel) =>
    Boolean(
      state.token?.accessToken &&
      state.token?.refreshToken &&
      state.token?.expiresIn &&
      state.token?.refreshTime
    )
  );

  useEffect(() => {
    if (appRefNo && canRefreshToken) {
      return scheduleTokenRefresh(dispatch);
    }
  }, [appRefNo, canRefreshToken, dispatch]);

  const leaveApplication = () => {
    isRedirecting.current = true;
    clearQuitTimer();
    dispatch(authAction.clearTokens());
    window.location.assign(`${import.meta.env.VITE_SC_URL}`);
  };

  const startQuitTimer = () => {
    const timerId = setTimeout(
      leaveApplication,
      Number(`${import.meta.env.VITE_IDLE_TIMEOUT_DURATION}`) * 1000
    );
    setQuitTimerId(timerId);
  };

  const clearQuitTimer = () => {
    if (quitTimerId) {
      clearTimeout(quitTimerId);
      setQuitTimerId(null);
    }
  };

  const onIdle = () => {
    setIsIdle(true);
    startQuitTimer();
  };

  const onActive = () => {
    clearQuitTimer();
  };

  /**
   * Sets up event listeners for beforeunload and popstate to handle browser close and back navigation confirmation.
   */
  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (isRedirecting.current) {
        return;
      }
      event.preventDefault();
      Reflect.set(event, 'returnValue', BROWSER_INFO.CLOSE_CONFIRMATION_MESSAGE);
      return BROWSER_INFO.CLOSE_CONFIRMATION_MESSAGE;
    };

    /**
     * Handles the popstate event to confirm navigation when the user attempts to go back in the browser history.
     * @returns {void} Nothing is returned from this handler.
     */
    const handlePopState = () => {
      if (restoringHistory.current) {
        restoringHistory.current = false;
        return;
      }

      if (window.confirm(BROWSER_INFO.CLOSE_CONFIRMATION_MESSAGE)) {
        window.location.assign(`${import.meta.env.VITE_SC_URL}`);
      } else {
        restoringHistory.current = true;
        window.history.forward();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  return (
    <BrowserRouter basename="/">
      {activateTimeDetector && !isIdle && (
        <ActivityDetector
          enabled={activateTimeDetector}
          timeout={Number(`${import.meta.env.VITE_IDLE_TIMEOUT_DURATION}`) * 1000}
          onIdle={onIdle}
          onActive={onActive}
        />
      )}
      {isIdle && activateTimeDetector && (
        <NoticeModel
          modelName={{ businessOtp: false, contactOtp: false, idle: true }}
          onLeaveApplication={leaveApplication}
          handlebuttonClick={() => {
            clearQuitTimer();
            setIsIdle(false);
          }}
        />
      )}
      <Suspense fallback={<p>loading...</p>}>
        <AppRoutes />
      </Suspense>
    </BrowserRouter>
  );
};

export default App;
