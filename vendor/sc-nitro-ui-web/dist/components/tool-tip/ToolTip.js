import { jsx } from 'react/jsx-runtime';
import DOMPurify from 'dompurify';
import React__default from 'react';
import styles from './ToolTip.module.scss.js';

const VARIANT_TYPE = ["info", "warning", "error"];
const ToolTip = ({
  content,
  variant = "warning",
  id,
  parseTextAsHTML = false,
  onMessageClick = () => {
  },
  "aria-label": ariaLabel,
  assertive = false,
  visible = true
}) => {
  const uniqueId = React__default.useId();
  const finalId = id ?? `tooltip-${uniqueId}`;
  const isClickable = onMessageClick.toString() !== "() => {}";
  const commonProps = {
    onClick: onMessageClick,
    role: isClickable ? "button" : void 0
  };
  const renderContent = () => {
    if (React__default.isValidElement(content)) {
      return content;
    }
    if (parseTextAsHTML && typeof content === "string") {
      return (
        // eslint-disable-next-line @eslint-react/dom/no-dangerously-set-innerhtml -- sanitized with DOMPurify
        /* @__PURE__ */ jsx("div", { ...commonProps, dangerouslySetInnerHTML: { __html: DOMPurify.sanitize(content) } })
      );
    }
    return /* @__PURE__ */ jsx("div", { ...commonProps, children: content });
  };
  const getAriaLive = () => {
    if (!visible) return "off";
    if (assertive || variant === "error") return "assertive";
    return "polite";
  };
  if (!visible) {
    return null;
  }
  return /* @__PURE__ */ jsx(
    "div",
    {
      id: finalId,
      role: "tooltip",
      "aria-live": getAriaLive(),
      "aria-label": ariaLabel ? `${ariaLabel}-${uniqueId}` : void 0,
      "aria-atomic": "true",
      className: `${styles.toolTipWrapper} ${styles[variant]}`,
      children: renderContent()
    }
  );
};
ToolTip.displayName = "ToolTip";

export { ToolTip, VARIANT_TYPE };
