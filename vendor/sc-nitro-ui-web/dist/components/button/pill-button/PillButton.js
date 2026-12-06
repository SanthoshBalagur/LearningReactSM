import { jsx, Fragment, jsxs } from 'react/jsx-runtime';
import classNames from 'classnames';
import { forwardRef, useState, useRef, useLayoutEffect, useEffect } from 'react';
import { Spinner } from '../../spinner/Spinner.js';
import { Button } from '../Button.js';
import { PILL_BUTTON_DEFAULTS } from '../Button.defaults.js';
import styles from './PillButton.module.scss.js';

const PERCENTAGE_MIN = 0;
const PERCENTAGE_MAX = 100;
const CONTENT_WIDTH_THRESHOLD = 0.1;
const renderLeftIcon = (leftIcon) => {
  if (!leftIcon) return null;
  return /* @__PURE__ */ jsx("div", { "data-testid": "left-icon-wrapper", className: styles.leftIcon, children: leftIcon });
};
const renderRightContent = (rightContent) => {
  if (!rightContent) return null;
  return /* @__PURE__ */ jsx("div", { "data-testid": "right-content-wrapper", children: rightContent });
};
const PillButton = forwardRef(
  ({
    isFullWidth = PILL_BUTTON_DEFAULTS.isFullWidth,
    isLoading,
    isDisabled,
    leftIcon,
    rightContent,
    className,
    variant,
    percentage = PILL_BUTTON_DEFAULTS.percentage,
    style,
    ...props
  }, ref) => {
    const [contentWidth, setContentWidth] = useState(0);
    const innerRef = useRef(null);
    const contentRef = useRef(null);
    const isScrollVariant = variant === "lightScroll";
    const normalizedPercentage = isScrollVariant ? Math.min(Math.max(percentage, PERCENTAGE_MIN), PERCENTAGE_MAX) : PERCENTAGE_MIN;
    const pillButtonClasses = classNames(
      styles.pillButton,
      styles[variant],
      {
        [styles.loading]: isLoading,
        [styles.disabled]: isDisabled,
        [styles.fullWidth]: isFullWidth
      },
      className
    );
    const buttonStyles = {
      ...style,
      ...isScrollVariant && {
        "--scroll-progress": `${normalizedPercentage}%`,
        "--scroll-progress-width": `${contentWidth}px`
      }
    };
    useLayoutEffect(() => {
      if (isScrollVariant && contentRef.current && innerRef.current) {
        const normalizedPercentage2 = Math.min(Math.max(percentage, PERCENTAGE_MIN), PERCENTAGE_MAX);
        const gap = (innerRef.current.offsetWidth - contentRef.current.offsetWidth) / 2;
        const width = innerRef.current.offsetWidth * (normalizedPercentage2 / 100) - gap;
        const newWidth = Math.max(width, PERCENTAGE_MIN);
        setContentWidth(
          (prev) => Math.abs(prev - newWidth) > CONTENT_WIDTH_THRESHOLD ? newWidth : prev
        );
      }
    }, [variant, percentage, props.children, leftIcon, isScrollVariant]);
    useEffect(() => {
      if (isScrollVariant) {
        if (typeof ref === "function") {
          ref(innerRef.current);
        } else if (ref) {
          ref.current = innerRef.current;
        }
      }
    }, [ref, variant, isScrollVariant]);
    const buttonRef = isScrollVariant ? innerRef : ref;
    const renderScrollContent = () => /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs("span", { ref: contentRef, className: styles.scrollTextHidden, "data-testid": "scroll-hidden", children: [
        renderLeftIcon(leftIcon),
        props.children
      ] }),
      /* @__PURE__ */ jsxs("div", { className: styles.scrollContentWrapper, children: [
        /* @__PURE__ */ jsxs("div", { className: styles.scrollRemaining, "data-testid": "scroll-remaining", children: [
          renderLeftIcon(leftIcon),
          props.children
        ] }),
        /* @__PURE__ */ jsxs("div", { className: styles.scrollCompleted, "data-testid": "scroll-completed", children: [
          renderLeftIcon(leftIcon),
          props.children
        ] })
      ] })
    ] });
    const renderDefaultContent = () => /* @__PURE__ */ jsxs(Fragment, { children: [
      renderLeftIcon(leftIcon),
      props.children,
      renderRightContent(rightContent)
    ] });
    return /* @__PURE__ */ jsx(
      Button,
      {
        ref: buttonRef,
        variant,
        className: pillButtonClasses,
        isLoading,
        isDisabled,
        style: buttonStyles,
        ...props,
        children: isLoading ? /* @__PURE__ */ jsx("div", { className: styles.spinnerWrapper, children: /* @__PURE__ */ jsx(Spinner, { variant }) }) : /* @__PURE__ */ jsx(Fragment, { children: isScrollVariant ? renderScrollContent() : renderDefaultContent() })
      }
    );
  }
);
PillButton.displayName = "PillButton";

export { PillButton };
