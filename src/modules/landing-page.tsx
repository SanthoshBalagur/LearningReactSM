import { useEffect, useMemo } from 'react';
import Fields from '../components/fields/fields';
import { useDispatch, useSelector } from 'react-redux';
import { stageFields } from '../utils/stageFIelds';
import type { KeyWithAnyModel } from '../model/common-model';
import type { AppDispatch } from '../store/store';
import { stagesAction } from '../store/stage-sclice';

const LandingPage = () => {
  const formSelector = useSelector((state: KeyWithAnyModel) => state.stages.forms);
  const currentStages = useSelector((state: KeyWithAnyModel) => state.stages.currentStage);
  const dispatch = useDispatch<AppDispatch>();
  const journeyResetCount = useSelector((state: KeyWithAnyModel) => state.stages.journeyResetCount);
  /*
   * Derives current stage fields from form configuration.
   * Resets mandatory/new-old field trackers before rebuilding field list.
   */
  useEffect(() => {
    const formData = formSelector?.[currentStages];
    if (formData) {
      dispatch(stagesAction.getMandatoryFields(null))
      dispatch(stagesAction.resetNewAndOldFields());
    }
  }, [formSelector, currentStages, dispatch]);

  const fields = useMemo(() => {
    const formData = formSelector?.[currentStages];
    if (formData) {
      return stageFields([{ fields: formData }], currentStages);
    }
    return null;
  }, [formSelector, currentStages]);

  return <>{fields && <Fields key={journeyResetCount} formFields={fields} />}</>;
};

export default LandingPage;
