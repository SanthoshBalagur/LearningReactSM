import { jsxs, jsx, Fragment } from 'react/jsx-runtime';
import classNames from 'classnames';
import { forwardRef, useMemo, useState, useRef, useLayoutEffect, useEffect } from 'react';
import y from '../../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/TrustPoint.mjs';
import { Button } from '../Button.js';
import { CURVED_BUTTON_DEFAULTS } from '../Button.defaults.js';
import styles from './CurvedButton.module.scss.js';

const LOADING_ICON_SIZE = 7;
const PERCENTAGE_MIN = 0;
const PERCENTAGE_MAX = 100;
const CONTENT_WIDTH_THRESHOLD = 0.1;
const CurvedButton = forwardRef(
  ({
    variant = CURVED_BUTTON_DEFAULTS.variant,
    isLoading = CURVED_BUTTON_DEFAULTS.isLoading,
    isDisabled = CURVED_BUTTON_DEFAULTS.isDisabled,
    leftIcon,
    rightIcon,
    iconColor = CURVED_BUTTON_DEFAULTS.iconColor,
    useStyleColor = false,
    size = CURVED_BUTTON_DEFAULTS.size,
    className,
    children,
    style,
    percentage = CURVED_BUTTON_DEFAULTS.percentage,
    ...restProps
  }, ref) => {
    const leftIconElement = useMemo(() => {
      if (isLoading) {
        return /* @__PURE__ */ jsxs("div", { className: styles.iconLoadingContainer, children: [
          /* @__PURE__ */ jsx("div", { className: styles.firstArrowIconLoadingDiv, children: /* @__PURE__ */ jsx(
            y,
            {
              className: styles.iconLoading,
              width: LOADING_ICON_SIZE,
              height: LOADING_ICON_SIZE,
              enableVwConversion: false
            }
          ) }),
          /* @__PURE__ */ jsx("div", { className: styles.secondArrowIconLoadingDiv, children: /* @__PURE__ */ jsx(
            y,
            {
              className: styles.iconLoading,
              width: LOADING_ICON_SIZE,
              height: LOADING_ICON_SIZE,
              enableVwConversion: false
            }
          ) }),
          /* @__PURE__ */ jsx("div", { className: styles.thirdArrowIconLoadingDiv, children: /* @__PURE__ */ jsx(
            y,
            {
              className: styles.iconLoading,
              width: LOADING_ICON_SIZE,
              height: LOADING_ICON_SIZE,
              enableVwConversion: false
            }
          ) })
        ] });
      }
      if (!leftIcon) return null;
      return /* @__PURE__ */ jsx("div", { "data-testid": "left-icon-wrapper", className: styles.leftIcon, children: leftIcon });
    }, [isLoading, leftIcon]);
    const rightIconElement = useMemo(() => {
      if (!rightIcon) return null;
      return /* @__PURE__ */ jsx("div", { "data-testid": "right-icon-wrapper", className: styles.rightIcon, children: rightIcon });
    }, [rightIcon]);
    const [contentWidth, setContentWidth] = useState(0);
    const innerRef = useRef(null);
    const contentRef = useRef(null);
    const renderScrollContent = () => {
      return /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsxs("span", { ref: contentRef, className: styles.scrollTextHidden, "data-testid": "scroll-hidden", children: [
          leftIconElement,
          children,
          rightIconElement
        ] }),
        /* @__PURE__ */ jsxs("div", { className: styles.scrollContentWrapper, children: [
          /* @__PURE__ */ jsxs("div", { className: styles.scrollRemaining, "data-testid": "scroll-remaining", children: [
            leftIconElement,
            children,
            rightIconElement
          ] }),
          /* @__PURE__ */ jsxs("div", { className: styles.scrollCompleted, "data-testid": "scroll-completed", children: [
            leftIconElement,
            children,
            rightIconElement
          ] })
        ] })
      ] });
    };
    const renderDefaultContent = () => /* @__PURE__ */ jsxs(Fragment, { children: [
      leftIconElement,
      children,
      rightIconElement
    ] });
    const isScrollVariant = variant === "darkScroll" || variant === "overlayScroll";
    const normalizedPercentage = isScrollVariant ? Math.min(Math.max(percentage, PERCENTAGE_MIN), PERCENTAGE_MAX) : PERCENTAGE_MIN;
    const curvedButtonClasses = classNames(
      styles.curvedButton,
      styles[variant],
      {
        [styles.loading]: isLoading,
        [styles.disabled]: isDisabled
      },
      className
    );
    const buttonStyles = {
      ...style,
      // Only set --icon-color-default if useStyleColor is false
      ...!useStyleColor && { "--icon-color-default": iconColor },
      ...isScrollVariant && {
        "--scroll-progress": `${normalizedPercentage}%`,
        "--scroll-progress-width": `${contentWidth}px`
      }
    };
    useLayoutEffect(() => {
      if (isScrollVariant && contentRef.current && innerRef.current) {
        const normalizedPercentage2 = Math.min(Math.max(percentage, PERCENTAGE_MIN), PERCENTAGE_MAX);
        const { paddingLeft } = window.getComputedStyle(innerRef.current);
        const width = innerRef.current.offsetWidth * normalizedPercentage2 / PERCENTAGE_MAX - Number.parseFloat(paddingLeft);
        const newWidth = Math.max(width, PERCENTAGE_MIN);
        setContentWidth(
          (prev) => Math.abs(prev - newWidth) > CONTENT_WIDTH_THRESHOLD ? newWidth : prev
        );
      }
    }, [variant, percentage, children, leftIcon, rightIcon, size, isScrollVariant]);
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
    return /* @__PURE__ */ jsx(
      Button,
      {
        ref: buttonRef,
        variant,
        size,
        layout: CURVED_BUTTON_DEFAULTS.layout,
        radius: CURVED_BUTTON_DEFAULTS.radius,
        isLoading,
        isDisabled,
        className: curvedButtonClasses,
        style: buttonStyles,
        ...restProps,
        children: isScrollVariant ? renderScrollContent() : renderDefaultContent()
      }
    );
  }
);
CurvedButton.displayName = "CurvedButton";

export { CurvedButton };
