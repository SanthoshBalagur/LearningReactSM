import React, { useState, useCallback, useEffect, type ChangeEvent } from 'react';
import { fetchApplicantNo } from '../../utils/fetchApplicantNo';
import { useDispatch, useSelector } from 'react-redux';
import { PINInput } from 'sc-nitro-ui-web';
import type { KeyWithAnyModel, StoreModel } from '../../model/common-model';
import { fieldError } from '../../utils/fieldLevelError';
import { stagesAction } from '../../store/stage-sclice';
import { fetchApiData } from '../../utils/api';
import type { AppDispatch } from '../../store/store';
import { STAGES } from '../../assets/lang/en/json/constants.json';
import { VERIFY } from '../../assets/lang/en/json/fieldNameErrors.json';
import EntityCard from '../entity-card/entity-card';
import './review-code.scss';

interface ReviewCodeFieldConfig extends KeyWithAnyModel {
  fieldName: string;
  label_name: string;
}

interface ReviewCodeProps {
  data: ReviewCodeFieldConfig;
  handleCallback: (fieldProps: ReviewCodeFieldConfig, value: string | number) => void;
  handleFieldDispatch: (fieldName: string, value: string | number) => void;
}

const ReviewCode = React.memo(({ data, handleCallback, handleFieldDispatch }: ReviewCodeProps) => {
  const { fieldName } = data;

  /*
   * Holds field value, disabled mode, validation message, and region selection.
   * These states drive text/mobile rendering and dispatch payload formatting.
   */
  const [value, setValue] = useState<string>('');
  /**
   * Holds error message for the review code input field. It is updated based on validation checks and API responses.
   */
  const [error, setError] = useState<string>('');
  /**
   * Indicates whether the review code input field is disabled. It is set to true after a successful API response to prevent further edits.
   */
  const [reviewCodeDisabled, setReviewCodeDisabled] = useState<boolean>(false);
  /**
   * Indicates whether the search operation is in progress. It is set to true when an API request is made and false when the request completes, allowing for loading indicators to be displayed.
   */
  const [searchLoading, setSearchLoading] = useState(false);
  /**
   * Dispatch function from Redux to send actions to the store. It is used to update the global state based on user interactions and API responses.
   */
  const dispatch = useDispatch<AppDispatch>();

  /**
   * Hooks into the Redux store to check for field-level errors related to the review code input. It uses a selector to access the error state and determine if the current field has an associated error message.
   * Checks if there is a field-level error for the review code input field in the global state. It uses a selector to access the error state from the Redux store and determines if the current field has an associated error message.
   */
  const hasFieldError = useSelector((state: StoreModel) => fieldError(state.stages.error, data));

  /*
   * Handles text/mobile input changes and applies formatting rules.
   * Dispatches normalized values to parent handlers when valid.
   */
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const userInput = event.target.value;
      if (error) {
        setError('');
      }
      handleCallback(data, '');
      setValue(userInput);
    },
    [data, error, handleCallback]
  );

  /**
   * @param inputValue - Optional string parameter representing the value to be searched. If not provided, the current state value is used.
   * @description Triggers a search operation based on the provided input value or the current state value. It performs validation checks, sets loading states, and dispatches API requests. Upon successful response, it updates the global state and disables further input. In case of errors, it sets appropriate error messages.
   * @returns void
   */
  const triggerSearch = useCallback(
    (inputValue?: string) => {
      const trimmedValue = (inputValue ?? value).trim();
      if (error || !trimmedValue) {
        setError(VERIFY.REVIEW_CODE);
        return;
      }

      setSearchLoading(true);
      fetchApiData(dispatch, {
        name: STAGES.REVIEW_CODE,
        payload: { reviewCode: trimmedValue, applicantNo: fetchApplicantNo() },
      })
        .then((response) => {
          handleCallback(data, trimmedValue);
          handleFieldDispatch(fieldName, trimmedValue);
          dispatch(stagesAction.profileInformation(response));
          setError('');
          setReviewCodeDisabled(true);
        })
        .catch(() => {
          setError(VERIFY.REVIEW_CODE_INVALID);
        })
        .finally(() => {
          setSearchLoading(false);
        });
    },
    [data, dispatch, error, fieldName, handleCallback, handleFieldDispatch, value]
  );

  /*
   * Hooks into the component lifecycle to synchronize the local error state with the global field error flags. If a field-level error is detected, it resets the input value and sets an appropriate error message. This ensures that the user receives immediate feedback when validation fails, enhancing the overall user experience.
   * Syncs component error state with global field error flags.
   * Shows contextual missing-value message when stage validation fails.
   */
  useEffect(() => {
    if (hasFieldError) {
      setValue('');
      setError(VERIFY.REVIEW_CODE);
    }
  }, [hasFieldError]);

  /**
   * @param completedValue - A string representing the value entered by the user in the PIN input field. It is expected to be a 6-character string.
   * @description This function is called when the user completes entering the PIN code. It checks if the entered value is exactly 6 characters long and, if so, triggers the search operation using the provided value. This ensures that the search is only initiated when a complete and valid code is entered.
   * @returns void
   */
  const handleComplete = useCallback(
    (completedValue: string) => {
      if (completedValue.length === 6) {
        triggerSearch(completedValue);
      }
    },
    [triggerSearch]
  );

  return (
    <div className="review-code-container">
      <PINInput
        pinLabel="Review code"
        length={6}
        value={value}
        autofill={true}
        allowAutoFocus={true}
        disabled={reviewCodeDisabled}
        pinVisibility={true}
        onChange={handleChange}
        onComplete={handleComplete}
        status={error.length > 0 ? 'error' : 'none'}
        errMessage={error}
        inputMode="numeric"
        pattern="[0-9]*"
      />
      {searchLoading && <div className="loader">loading...</div>}

      {reviewCodeDisabled && <EntityCard />}
    </div>
  );
});

ReviewCode.displayName = 'ReviewCode';

export default ReviewCode;
