import { useDispatch, useSelector } from 'react-redux';
import {
  SME_ACCOUNT_APPLICATION,
  THANK_YOU_INFO_TITLE,
  THANK_YOU_INFO_DESC,
  STAGES,
  BACK,
} from '../../assets/lang/en/json/constants.json';
import { THANK_YOU } from '../../assets/lang/en/json/labelName.json';
import type { StoreModel } from '../../model/common-model';
import type { AppDispatch } from '../../store/store';
import { nextStageFun } from '../../utils/nextStage';
import { isSoleProprietorship } from '../../utils/isSoleProprietorship';
import { stagesAction } from '../../store/stage-sclice';

import './custom-header.scss';
import { lovFetchRequest } from '../../utils/fetchLov';

const CustomHeader = () => {
  const dispatch = useDispatch<AppDispatch>();

  /**
   * useSelector defined to get the current stage from the store. It is used to determine the current stage of the application and to navigate back to the previous stage when the back button is clicked.
   */
  const currentStages = useSelector((state: StoreModel) => state.stages.currentStage);

  /**
   * Reads the pre-computed thank-you stage flag directly from the store
   *  instead of re-deriving it locally from currentStages on every render.
   */
  const isThankYouStage = useSelector((state: StoreModel) => state.stages.isThankYouStage);
  const stageSelector = useSelector((state: StoreModel) => state.stages.stages);

  const formsSelector = useSelector((state: StoreModel) => state.stages.forms);

  const showProcessingHeader = isThankYouStage && isSoleProprietorship(stageSelector);
  const thankYouTitleContent = showProcessingHeader ? (
    <span className="custom-header__title-line">{THANK_YOU.PROCCESSING_APPLICATION}</span>
  ) : (
    <>
      <span className="custom-header__title-line">{THANK_YOU_INFO_TITLE}</span>
      <span className="custom-header__title-line">{THANK_YOU_INFO_DESC}</span>
    </>
  );

  const backToPreviousPage = async () => {
    if (currentStages !== STAGES.CONTACT) {
      const nextStage = nextStageFun(currentStages, true);
      await dispatch(lovFetchRequest(formsSelector[nextStage], nextStage));
      dispatch(stagesAction.setCurrentStage(nextStage));
    } else {
      window.location.href = `${import.meta.env.VITE_SC_URL}`;
    }
  };

  return (
    <div
      className={`custom-header${isThankYouStage ? ' header_thankyou' : ''}`}
      id={isThankYouStage ? 'header_animation' : ''}
    >
      {!isThankYouStage && (
        <button className="custom-header__back" type="button" onClick={backToPreviousPage}>
          <div className="custom-header__back-icon">{BACK}</div>
        </button>
      )}
      <div
        className={`custom-header__title${isThankYouStage ? ' custom-header__title--thankyou' : ''}`}
      >
        {isThankYouStage ? thankYouTitleContent : SME_ACCOUNT_APPLICATION}
      </div>
      <div className="custom-header__three-dots"></div>
    </div>
  );
};

export default CustomHeader;
