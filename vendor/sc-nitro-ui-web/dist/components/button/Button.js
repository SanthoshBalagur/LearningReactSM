import { jsx } from 'react/jsx-runtime';
import classNames from 'classnames';
import React__default, { forwardRef } from 'react';
import { generateAnalyticsDataId } from '../../utils/generateAnalyticsDataId.js';
import { BUTTON_DEFAULTS } from './Button.defaults.js';
import styles from './Button.module.scss.js';

const Button = forwardRef(
  ({
    className,
    variant = BUTTON_DEFAULTS.variant,
    size = BUTTON_DEFAULTS.size,
    layout = BUTTON_DEFAULTS.layout,
    radius = BUTTON_DEFAULTS.radius,
    isDisabled = BUTTON_DEFAULTS.isDisabled,
    isLoading = BUTTON_DEFAULTS.isLoading,
    "aria-label": ariaLabel,
    "data-testid": dataTestId,
    children,
    type: buttonType,
    // Extract buttonType as type
    buttonType: _buttonType,
    // Extract and ignore buttonType to prevent DOM prop warning
    ...props
  }, ref) => {
    const buttonClasses = classNames(
      styles.button,
      styles[variant],
      styles[radius],
      styles[`size${size.charAt(0).toUpperCase() + size.slice(1)}`],
      styles[`layout${layout.charAt(0).toUpperCase() + layout.slice(1)}`],
      {
        [styles.disabled]: isDisabled,
        [styles.loading]: isLoading
      },
      className
    );
    const generateTestId = (props2) => {
      const testIdParts = [];
      if (props2.variant) testIdParts.push(`variant-${props2.variant}`);
      return testIdParts.length > 0 ? `button-${testIdParts.join("__")}` : "button-default";
    };
    const extractName = (node) => {
      if (typeof node === "string" && node.trim()) return node;
      if (Array.isArray(node)) {
        const name = node.map((child) => extractName(child)).join(" ").trim();
        return name || "";
      }
      if (React__default.isValidElement(node)) {
        const { children: children2 } = node.props;
        return extractName(children2);
      }
      return "";
    };
    const getAriaLabel = (children2) => {
      const name = typeof children2 === "string" ? children2 : extractName(children2);
      return name?.trim() || "button";
    };
    ariaLabel = ariaLabel ?? getAriaLabel(children);
    const defaultTestId = generateTestId({
      variant,
      ...props
    });
    const finalTestId = dataTestId ?? defaultTestId;
    const dataAnalyticsId = props?.["data-analytics-id"];
    return /* @__PURE__ */ jsx(
      "button",
      {
        ref,
        type: buttonType,
        className: buttonClasses,
        disabled: isDisabled,
        "data-testid": finalTestId,
        "aria-label": ariaLabel,
        style: { ...props.style },
        ...props,
        "data-analytics-id": dataAnalyticsId ?? `button_${generateAnalyticsDataId(ariaLabel)}`,
        "data-analytics-check": "yes",
        children
      }
    );
  }
);
Button.displayName = "Button";

export { Button };
