import { jsx, jsxs } from 'react/jsx-runtime';
import * as React from 'react';
import styles from './Label.module.scss.js';

const LABEL_VARIANTS = [
  "headTitle",
  "subHeadTitle",
  "title",
  "subTitle",
  "pageTitle",
  "formTitle",
  "formSubTitle",
  "subText",
  "cardTitle",
  "totalLabel",
  "holdingTitle",
  "holdingDesc",
  "link",
  "currency",
  "greeting",
  "sectionTitle",
  "secondaryLink"
];
const generateTestId = (props) => {
  const testIdParts = [];
  if (props.variant) testIdParts.push(`variant-${props.variant}`);
  if (props.color) testIdParts.push(`color-${props.color}`);
  return testIdParts.length > 0 ? `label-${testIdParts.join("__")}` : "label-default";
};
const Label = React.forwardRef(
  ({
    className,
    variant,
    color = "",
    style,
    "data-testid": dataTestId,
    "aria-describedby": ariaDescribedBy,
    required = false,
    children,
    ...props
  }, ref) => {
    const uniqueId = React.useId();
    const variantClass = variant ? styles[variant] : "";
    const colorVar = color ? `var(--${color})` : "";
    const combinedClasses = ` ${styles.label} ${variantClass} ${className ?? ""}`.trim();
    const defaultTestId = generateTestId({
      variant,
      color,
      ...props
    });
    const finalTestId = (dataTestId ?? defaultTestId) + "-" + uniqueId;
    const finalAriaDescribedBy = ariaDescribedBy ? `${ariaDescribedBy}-${uniqueId}` : void 0;
    return /* @__PURE__ */ jsx(
      "label",
      {
        ref,
        className: combinedClasses,
        style: { color: colorVar, ...style },
        "data-testid": finalTestId,
        "aria-describedby": finalAriaDescribedBy,
        "aria-required": required || void 0,
        ...props,
        children
      }
    );
  }
);
Label.displayName = "Label";
const TextFontMix = ({
  boldString,
  normalString,
  className,
  "aria-label": ariaLabel,
  ...props
}) => {
  return /* @__PURE__ */ jsxs("span", { className, "aria-label": ariaLabel, ...props, children: [
    /* @__PURE__ */ jsx("span", { className: styles.boldFont, children: boldString }),
    /* @__PURE__ */ jsx("span", { className: styles.normalFont, children: normalString })
  ] });
};
TextFontMix.displayName = "TextFontMix";

export { LABEL_VARIANTS, Label, TextFontMix };
