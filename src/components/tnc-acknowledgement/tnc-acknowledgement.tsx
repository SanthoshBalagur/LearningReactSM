import React, { useState } from 'react';
import { SimpleCard, TermCondition } from 'sc-nitro-ui-web';
import { TNC_ACKNOWLEDGEMENT } from '../../assets/lang/en/json/labelName.json';
import { ACKNOWLEDGEMENT } from '../../assets/lang/en/json/fieldNameErrors.json';
import { FIELD_NAME } from '../../assets/lang/en/json/fieldName.json';
import { TNC_VALUES } from '../../assets/lang/en/json/constants.json';
import type { KeyWithAnyModel, StoreModel } from '../../model/common-model';
import './tnc-acknowledgement.scss';
import { useSelector } from 'react-redux';
import { fieldError } from '../../utils/fieldLevelError';
type TncAcknowledgementProps = {
  data: KeyWithAnyModel;
  handleCallback: (fieldProps: KeyWithAnyModel, value: string) => void;
  handleFieldDispatch: (fieldName: string, value: string) => void;
};

const TncAcknowledgement: React.FC<TncAcknowledgementProps> = ({
  data,
  handleCallback,
  handleFieldDispatch,
}) => {
  /**
   * Manages the state of the checkbox for T&C acknowledgement.
   */
  const { fieldName, label_name: labelName } = data;
  const isMandate = fieldName === FIELD_NAME.TC_ACCEPTANCE;
  const checkboxText = isMandate ? labelName : TNC_ACKNOWLEDGEMENT.CHECKBOX_TEXT;
  /**
   * Uses persisted acceptance until the user changes the checkbox.
   */
  const [isChecked, setIsChecked] = useState<boolean>();
  /**
   * Renders the T&C acknowledgement component with a checkbox and error handling.
   */
  const content = TNC_ACKNOWLEDGEMENT.POINTS.map((point) => `\u2022 ${point}`).join('\n');

  /**
   * Retrieves the current error state and stage information from the Redux store.
   * Determines if the checkbox should be checked based on persisted state or current user interaction.
   * Displays an error message if the checkbox is not checked and there is a field-level error.
   */
  const fieldErrorSelector = useSelector((state: StoreModel) => state.stages.error);
  /**
   * Checks if the checkbox should be checked based on persisted state or current user interaction.
   * If the checkbox is not checked and there is a field-level error, an error message is displayed.
   * The changeHandler function updates the checkbox state and dispatches the new value to the parent component.
   */
  const stagesSelector = useSelector((state: StoreModel) => state.stages.stages);
  const currentStages = useSelector((state: StoreModel) => state.stages.currentStage);
  const persistedChecked =
    stagesSelector?.applicants?.[currentStages]?.[fieldName] === TNC_VALUES.ACCEPTED_VALUE;
  const checked = isChecked ?? persistedChecked;

  /**
   * Determines if there is a field-level error for the T&C acknowledgement checkbox.
   * If the checkbox is not checked and there is a field-level error, an error message is displayed.
   */
  const error =
    !checked && fieldError(fieldErrorSelector, data) ? ACKNOWLEDGEMENT.DEFAULT_ERROR : '';

  /**
   * Handles the change event for the T&C acknowledgement checkbox.
   * @param event The change event triggered when the checkbox state changes.
   */
  const changeHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
    const userInput = event.target.checked;
    setIsChecked(userInput);
    const value = userInput ? TNC_VALUES.ACCEPTED_VALUE : '';
    handleCallback(data, value);
    handleFieldDispatch?.(fieldName, value);
  };

  return (
    <div className="tnc-acknowledgement">
      <div className="tnc-acknowledgement__content" style={{ whiteSpace: 'pre-line' }}>
        {!isMandate && <SimpleCard content={content} title={TNC_ACKNOWLEDGEMENT.TITLE} />}
        <div>
          <TermCondition
            aria-label={checkboxText}
            checked={checked}
            customContent={
              <span className={isMandate ? 'tnc-acknowledgement__mandate-text' : ''}>
                {checkboxText}
              </span>
            }
            disabled={!isMandate && persistedChecked}
            name={fieldName}
            value={TNC_VALUES.ACCEPTED_VALUE}
            onChange={changeHandler}
            required={true}
          />
        </div>
        {error && <div className="error">{error}</div>}
      </div>
    </div>
  );
};

export default TncAcknowledgement;
