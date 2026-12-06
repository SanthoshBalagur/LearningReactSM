import React, { startTransition, useCallback, useEffect, useRef, useState } from 'react';
import { OTP_VERIFICATION } from '../../assets/lang/en/json/labelName.json';
import { FIELD_NAME } from '../../assets/lang/en/json/fieldName.json';
import { INVALID_OTP } from '../../assets/lang/en/json/fieldNameErrors.json';
import { STAGES, CONTACT_OTP_KEY } from '../../assets/lang/en/json/constants.json';
import { COUNTRY_CODE } from '../../assets/lang/en/json/mobileRegions.json';

import './otp-model.scss';
import { createPortal } from 'react-dom';

import OtpInput from 'react-otp-input';
import { fetchApiData } from '../../utils/api';
import { useDispatch, useSelector } from 'react-redux';
import type { StoreModel } from '../../model/common-model';
import { stagesAction } from '../../store/stage-sclice';
import { otpPayload } from '../../utils/verifyOTPPayload';

interface OtpModelProps {
  name: string;
  handlebuttonClick: (data: string) => void;
  onSuccess?: () => void;
}

/**
 * Checks if all elements in an array are equal. Used to detect trivial/invalid OTPs (e.g. 111111).
 * @param arr Array of strings to check for equality.
 * @returns True if all elements are equal, false otherwise.
 */
const allEqual = (arr: string[]) => arr.every((val: string) => val === arr[0]);

/**
 * Masks the first 5 digits of the mobile number after the country code, e.g. +919234567234 → +91*****67234.
 * @param mobile The mobile number to mask.
 * @returns The masked mobile number.
 */
const maskMobileNumber = (response: Record<string, string>) => {
  const mobile = `${response[FIELD_NAME.MOBILE_NUMBER]}`;
  return mobile.replace(
    new RegExp(COUNTRY_CODE.MASK_REGEX),
    (_, masked, rest) => `${response[FIELD_NAME.COUNTRY_CODE]}${'*'.repeat(masked.length)}${rest}`
  );
};

const portalElement = document.getElementById('model-root');
const RESEND_WAIT_SECONDS = OTP_VERIFICATION.TWENTY;
const MAX_RESEND_ATTEMPTS = OTP_VERIFICATION.FOUR;

const OtpModel = ({ handlebuttonClick, onSuccess }: OtpModelProps) => {
  /**
   * Start Internal state
   */
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [count, setCount] = useState(RESEND_WAIT_SECONDS);
  const [resendAttempts, setResendAttempts] = useState(OTP_VERIFICATION.ZERO);
  const isOtpLocked = otp.length === OTP_VERIFICATION.SIX && !error;
  const isResendDisabled = count > OTP_VERIFICATION.ZERO || resendAttempts >= MAX_RESEND_ATTEMPTS;
  const dispatch = useDispatch();
  const onSuccessRef = useRef(onSuccess);

  /**
   * Start useSelector
   */
  const stageSelector = useSelector((state: StoreModel) => state.stages.stages);
  const currentStage = useSelector((state: StoreModel) => state.stages.currentStage);
  /*
   * Keeps the latest onSuccess callback available across async work.
   * Prevents stale closure issues after rerenders.
   */
  useEffect(() => {
    onSuccessRef.current = onSuccess;
  });

  /*
   * Sends either OTP verification or resend request based on retry flag.
   * On successful OTP verification, updates stage state and triggers onSuccess.
   */
  const triggerOtpRequest = useCallback(
    (retry?: string) => {
      startTransition(() => {
        const {
          [FIELD_NAME.EMAIL]: email,
          [FIELD_NAME.MOBILE_NUMBER]: mobileNo,
          [FIELD_NAME.COUNTRY_CODE]: countryCode,
          response: { activeApplicantNo },
        } = stageSelector.applicants[currentStage];
        const requestName = retry ?? 'otpRequest';
        const payload = retry
          ? {
              email: email,
              mobileNo: mobileNo,
              countryCode: countryCode,
              applicantNo: activeApplicantNo,
            }
          : otpPayload(otp);

        const request = {
          name: requestName,
          payload: payload,
        };
        fetchApiData(dispatch, request).then(() => {
          if (!retry) {
            dispatch(stagesAction.updateVerifyOtpStatus(false));
            onSuccessRef.current?.();
          }
        });
      });
    },
    [dispatch, otp, currentStage, stageSelector]
  );

  /*
   * Auto-triggers OTP verification when 6 valid digits are entered
   * and no validation error is present.
   */
  useEffect(() => {
    if (!error && otp && otp.length === OTP_VERIFICATION.SIX) {
      triggerOtpRequest();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otp, error]);

  /*
   * Runs resend cooldown timer.
   * Decrements every second until it reaches zero, then stops.
   */
  useEffect(() => {
    if (count <= OTP_VERIFICATION.ZERO) return;

    const timerId = window.setInterval(() => {
      setCount((previousCount) =>
        previousCount > OTP_VERIFICATION.ZERO
          ? previousCount - OTP_VERIFICATION.ONE
          : OTP_VERIFICATION.ZERO
      );
    }, OTP_VERIFICATION.INTERVAL);

    return () => window.clearInterval(timerId);
  }, [count]);

  if (!portalElement) return null;

  /**
   * Handles OTP input updates and validates against repeated-digit OTPs.
   * Sets an error when all 6 digits are identical.
   * @param data to ensure the length of the user inputs.
   */
  const changeHandler = (data: string) => {
    if (data && data.length === OTP_VERIFICATION.SIX) {
      setError(allEqual(data.split('')) ? INVALID_OTP : '');
    }
    setOtp(data);
  };

  /**
   * Renders each OTP input field with conditional styling.
   * Applies filled and error classes, and locks input once OTP is verified.
   * @param props Input HTML attributes for the OTP input field.
   * @returns A styled input element for OTP entry.
   */
  const renderText = (props: React.InputHTMLAttributes<HTMLInputElement>) => {
    const classes = [
      props.className,
      props.value ? 'data-filled' : '',
      error ? 'inputOtp-error' : '',
    ]
      .filter(Boolean)
      .join(' ');
    return <input {...props} className={classes} disabled={isOtpLocked} />;
  };

  /**
   * onResendClick - Handles resend action.
   * Prevents clicks during cooldown/limit, resets OTP, increments attempts,
   * restarts cooldown, and sends resend request.
   * @returns
   */
  const onResendClick = () => {
    if (isResendDisabled) return;

    setOtp('');
    setResendAttempts((previousAttempts) => previousAttempts + 1);
    setCount(RESEND_WAIT_SECONDS);
    triggerOtpRequest(STAGES.CONTACT);
  };

  return createPortal(
    <div className="overlay">
      <div className="otp">
        <div className="otp__header">
          <button
            type="button"
            className="otp__close"
            aria-label={OTP_VERIFICATION.ARIA_LABEL}
            onClick={() => handlebuttonClick(CONTACT_OTP_KEY)}
          ></button>
        </div>
        <div className="otp__body">
          <div className="otp__logo"></div>
          <div className="otp__content">
            <div className="otp__title">{OTP_VERIFICATION.TITLE}</div>
            <div className="otp__description">
              {OTP_VERIFICATION.DESCRIPTION}{' '}
              {stageSelector?.applicants?.[currentStage]?.[FIELD_NAME.MOBILE_NUMBER]
                ? maskMobileNumber(stageSelector?.applicants?.[currentStage])
                : ''}
            </div>
            <div className="otp__inputs">
              <OtpInput
                shouldAutoFocus
                value={otp}
                onChange={changeHandler}
                numInputs={OTP_VERIFICATION.SIX}
                inputType="tel"
                inputStyle={`inputOtp`}
                renderSeparator={<span>&nbsp;&nbsp;</span>}
                renderInput={(props) => renderText(props)}
              />
              {error && <div className="otp__error-desc">{error}</div>}
            </div>
            {!error && (
              <button
                className={`otp__resend ${!isResendDisabled ? 'otp__resend--enabled' : ''}`}
                type="button"
                onClick={onResendClick}
                disabled={isResendDisabled}
              >
                {OTP_VERIFICATION.RESEND_OTP} {isResendDisabled && <span>({count})</span>}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    portalElement
  );
};

export default OtpModel;
