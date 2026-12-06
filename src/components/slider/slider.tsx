import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import { SingleSlider } from 'sc-nitro-ui-web';
import type { KeyWithAnyModel, StoreModel } from '../../model/common-model';
import './slider.scss';
import { FIELD_NAME } from '../../assets/lang/en/json/fieldName.json';
import { useSelector } from 'react-redux';

interface SearchFieldConfig extends KeyWithAnyModel {
  fieldName: string;
  label_name: string;
  placeholder?: string;
  disabled?: boolean;
}

interface SliderProps {
  data: SearchFieldConfig;
  handleCallback: (fieldProps: SearchFieldConfig, value: string) => void;
  handleFieldDispatch: (fieldName: string, value: string) => void;
}

const SliderComponent = ({ data, handleCallback, handleFieldDispatch }: SliderProps) => {
  const { fieldName, label_name: labelName } = data;
  const stagesSelector = useSelector((state: StoreModel) => state.stages.stages);
  const currentStages = useSelector((state: StoreModel) => state.stages.currentStage);

  const stagedValue = Number(
    stagesSelector?.applicants?.[currentStages]?.[fieldName] ??
      stagesSelector?.questionnaire?.[fieldName] ??
      0
  );

  const [value, setValue] = useState<number>(stagedValue);
  const [syncedStaged, setSyncedStaged] = useState<number>(stagedValue);
  const [sliderKey, setSliderKey] = useState(0);

  // SingleSlider only reads defaultValue on mount, so remount it when the store value changes externally (prefill)
  if (stagedValue !== syncedStaged) {
    setSyncedStaged(stagedValue);
    if (stagedValue !== value) {
      setValue(stagedValue);
      setSliderKey((item) => item + 1);
    }
  }

  // Sync prefilled value into the user input store so Continue validation passes
  useEffect(() => {
    if (stagedValue) {
      handleCallback(data, String(stagedValue));
      handleFieldDispatch(fieldName, String(stagedValue));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stagedValue]);

  const changeHandler = useCallback(
    (eventOrValue: ChangeEvent<HTMLInputElement> | number | string) => {
      let newValue: string;

      if (typeof eventOrValue === 'object' && eventOrValue !== null && 'target' in eventOrValue) {
        // Standard ChangeEvent
        newValue = eventOrValue.target.value;
      } else {
        // SingleSlider passes value directly
        newValue = String(eventOrValue);
      }

      if (!newValue) return; // Guard against empty/undefined

      setValue(Number(newValue));
      handleCallback(data, newValue);
      handleFieldDispatch(fieldName, newValue);
    },
    [data, fieldName, handleCallback, handleFieldDispatch]
  );

  return (
    <>
      <div
        className={
          fieldName !== FIELD_NAME.OVERSEAS_FUND_TRANSFER
            ? 'slider-container'
            : 'slider-container slider-container-vertical'
        }
      >
        <label htmlFor={fieldName}>{labelName}</label>
        <div className="slider-container-bg">
          <SingleSlider
            key={sliderKey}
            name={fieldName}
            defaultValue={value}
            enableTrackBackground
            inputValue={value}
            maxValue={100}
            minValue={0}
            onChange={changeHandler}
            stepValue={0}
            thumbColor="sc-green-main"
            trackColor="sc-green-main"
          />
          <div className="slider-container-value">{value + '%'}</div>
        </div>
      </div>
    </>
  );
};

export default SliderComponent;
