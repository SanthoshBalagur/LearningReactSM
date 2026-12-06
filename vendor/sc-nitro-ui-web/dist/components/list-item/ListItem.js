import { jsx, jsxs, Fragment } from 'react/jsx-runtime';
import classNames from 'classnames';
import React__default from 'react';
import y from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/arrows/CaretRight.mjs';
import styles from './ListItem.module.scss.js';

const renderLeftContent = (leftIndicator, heroIcon) => {
  if (heroIcon) {
    return /* @__PURE__ */ jsx("span", { className: styles.heroIcon, children: heroIcon });
  }
  if (leftIndicator === void 0) return null;
  if (typeof leftIndicator === "number") {
    return /* @__PURE__ */ jsx("span", { className: styles.stepNumber, children: leftIndicator });
  }
  return /* @__PURE__ */ jsx("span", { className: styles.leftIcon, children: leftIndicator });
};
const ListItem = ({
  title,
  subtitle,
  subCta,
  leftIndicator,
  showArrow = true,
  tag,
  heroIcon,
  onClick,
  className,
  style,
  disabled = false,
  "data-testid": dataTestId,
  arrowIcon,
  role: roleProp,
  "aria-label": ariaLabel,
  "aria-selected": ariaSelected,
  hideBottomBorder = false
}) => {
  const arrowIsInteractive = React__default.isValidElement(arrowIcon) && arrowIcon.type === "button";
  const hasLeftContent = heroIcon !== void 0 || leftIndicator !== void 0;
  const commonProps = {
    className: classNames(
      styles.listItem,
      {
        [styles.clickable]: !!onClick && !disabled,
        [styles.disabled]: disabled,
        [styles.noBorder]: hideBottomBorder
      },
      className
    ),
    "data-testid": dataTestId ?? "list-item",
    "aria-label": ariaLabel,
    "aria-selected": ariaSelected,
    style
  };
  const children = /* @__PURE__ */ jsxs(Fragment, { children: [
    hasLeftContent && /* @__PURE__ */ jsx("span", { className: styles.leftContent, children: renderLeftContent(leftIndicator, heroIcon) }),
    /* @__PURE__ */ jsxs("span", { className: styles.content, children: [
      /* @__PURE__ */ jsxs("span", { className: styles.titleRow, children: [
        /* @__PURE__ */ jsx("span", { className: styles.title, children: title }),
        tag && /* @__PURE__ */ jsx("span", { className: styles.tag, children: tag })
      ] }),
      subtitle && /* @__PURE__ */ jsx("span", { className: styles.subtitle, children: subtitle }),
      subCta && /* @__PURE__ */ jsx("span", { className: styles.subCta, children: subCta })
    ] }),
    showArrow && /* @__PURE__ */ jsx("span", { className: styles.arrow, "aria-hidden": arrowIsInteractive ? void 0 : "true", children: arrowIcon ?? /* @__PURE__ */ jsx(y, { width: 24, height: 24 }) })
  ] });
  if (onClick) {
    return /* @__PURE__ */ jsx(
      "button",
      {
        ...commonProps,
        type: "button",
        role: roleProp,
        disabled,
        onClick,
        children
      }
    );
  }
  return /* @__PURE__ */ jsx("div", { ...commonProps, role: roleProp, "aria-disabled": disabled ? "true" : void 0, children });
};

export { ListItem as default };
