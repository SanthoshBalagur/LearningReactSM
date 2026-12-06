import React__default from 'react';
import g from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/security-warnings/WarningCircle.mjs';
import { InlineFeedBack } from '../../components/inline-feedback/InlineFeedBack.js';
import styles from './error-message.module.scss.js';

const INPUT_STATUS = ["error", "none"];
const processErrorMessages = (errMessage) => {
  if (!errMessage) return [];
  return Array.isArray(errMessage) ? errMessage : [errMessage];
};
const hasErrorMessages = (status, errMessage) => {
  const errorMessages = processErrorMessages(errMessage);
  return status === INPUT_STATUS[0] && errorMessages.length > 0;
};
const renderErrorMessages = (config) => {
  const { status, errMessage, errorId, className, icon } = config;
  if (!hasErrorMessages(status, errMessage)) {
    return null;
  }
  const errorMessages = processErrorMessages(errMessage);
  return React__default.createElement(
    "div",
    {
      id: errorId,
      role: "alert",
      "aria-live": "polite",
      className: className ?? styles.errorContainer
    },
    errorMessages.map(
      (message) => React__default.createElement(
        "div",
        {
          key: message,
          className: styles.errorMessage
        },
        React__default.createElement(InlineFeedBack, {
          icon: icon ?? React__default.createElement(g),
          message,
          variant: "error"
        })
      )
    )
  );
};

export { hasErrorMessages, processErrorMessages, renderErrorMessages };
