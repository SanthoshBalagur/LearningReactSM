import { jsxs, jsx } from 'react/jsx-runtime';
import classNames from 'classnames';
import f from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/system-devices/CheckCircle.mjs';
import styles from './InlineFeedback.module.scss.js';

const generateTestId = (props) => {
  const testIdParts = [];
  if (props.variant) testIdParts.push(`variant-${props.variant}`);
  return testIdParts.length > 0 ? `inline-feedback-${testIdParts.join("__")}` : "inline-feedback-default";
};
const InlineFeedBack = ({
  message,
  variant = "normal",
  icon = /* @__PURE__ */ jsx(f, {}),
  "data-testid": dataTestId,
  role = "status",
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  children,
  ...props
}) => {
  const messageClass = classNames(styles.message, styles[variant]);
  const defaultTestId = generateTestId({
    variant});
  const finalTestId = dataTestId ?? defaultTestId;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: styles.inlineFeedbackContainer,
      "data-testid": finalTestId,
      role,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledby,
      ...props,
      children: [
        icon && /* @__PURE__ */ jsx("div", { className: classNames(styles.icon, styles[variant]), children: icon }),
        /* @__PURE__ */ jsx("span", { className: messageClass, children: message ?? children })
      ]
    }
  );
};
InlineFeedBack.displayName = "InlineFeedBack";

export { InlineFeedBack };
