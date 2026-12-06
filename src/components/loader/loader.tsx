import { useEffect } from 'react';
import DOMPurify from 'dompurify';
import { useDispatch, useSelector } from 'react-redux';

import { stagesAction } from '../../store/stage-sclice';
import { resetStore } from '../../store/store';

import './loader.scss';
import constants from '../../assets/lang/en/json/constants.json';
import type { LoaderStatus, StoreModel } from '../../model/common-model';
import { CurvedButton } from 'sc-nitro-ui-web';

// Loader only displays the 'pending' and 'success' states as visible steps.
export type Loader__VisibleStatus = Extract<LoaderStatus, 'pending' | 'success'>;

const commonTxt: Record<Loader__VisibleStatus, { title: string; desc?: string }> = {
  pending: {
    title: constants.LOADER_PROGRESS_TITLE,
    desc: constants.LOADER_PROGRESS_DESC,
  },
  success: {
    title: constants.LOADER_COMPLETE_TITLE,
  },
};

const Loader = ({ status }: { status: Loader__VisibleStatus }) => {
  const dispatch = useDispatch();
  const clmFailed = useSelector((state: StoreModel) => state.stages.clmFailed); // Get the clmFailed flag from Redux

  /**
   * Sanitizes untrusted HTML to prevent XSS attacks.
   * @param untrustedHtml - The HTML string to sanitize.
   * @returns A sanitized HTML string safe for rendering.
   */
  const cleanHtml = (untrustedHtml: string) => DOMPurify.sanitize(untrustedHtml);
 
  const handleBackToHome = () => {
    dispatch(resetStore());
  };

  useEffect(() => {
    if ([constants.LOADER.SUCCESS, constants.LOADER.ERROR].includes(status)) {
      setTimeout(() => {
        dispatch(stagesAction.updateLoaderStatus(constants.LOADER.IDLE));
      }, 3000);
    }
  }, [status, dispatch]);

  // Build a typed statuses array from constants to avoid implicit `any` when
  // indexing `commonTxt` below. The type predicate narrows the runtime strings
  // to the LoaderStatus union.
  const statuses: Loader__VisibleStatus[] = [
    constants.LOADER.PENDING,
    constants.LOADER.SUCCESS,
  ].filter((v): v is Loader__VisibleStatus => v === 'pending' || v === 'success');

  return (
    <div className={`loader__wrapper${status ? ` ${status}` : ''}`}>
      <div className="loader__conatiner">
        <div className="loader__asset__box">
          <div className="loader__asset progress" />
          <div className="loader__asset complete" />
        </div>
        <div className="loader__text">
          {statuses.map((s, index) => {
            return (
              <div className={`text__wrapper ${s}`} key={`loader_${s}_${index}`}>
                {commonTxt[s].title && (
                  <div
                    className="loader__title"
                    dangerouslySetInnerHTML={{ __html: cleanHtml(commonTxt[s].title) }}
                  />
                )}
                {commonTxt[s].desc && (
                  <div
                    className="loader__desc"
                    dangerouslySetInnerHTML={{ __html: cleanHtml(commonTxt[s].desc) }}
                  />
                )}
                {clmFailed && (
                  <div className="loader__clm_failed">
                    <CurvedButton buttonType="button" onClick={handleBackToHome}>
                      {constants.RESET.BACK_TO_HOME}
                    </CurvedButton>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Loader;