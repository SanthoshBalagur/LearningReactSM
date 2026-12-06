import { jsxs, jsx } from 'react/jsx-runtime';
import classNames from 'classnames';
import { throttle } from 'lodash-es';
import { useRef, useState, useEffect } from 'react';
import { CurvedButton } from '../../button/curved-button/CurvedButton.js';
import styles from './ScrollPercentageCard.module.scss.js';

const ScrollPercentageCard = ({
  className,
  children,
  buttonCompletedText,
  buttonInProgressText,
  buttonProps,
  enableThrottle,
  throttleWait,
  throttleOptions
}) => {
  const containerRef = useRef(null);
  const [scrollPercentage, setScrollPercentage] = useState(0);
  useEffect(() => {
    const handleScroll = () => {
      if (containerRef.current) {
        const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
        const percentage = scrollTop / (scrollHeight - clientHeight) * 100;
        setScrollPercentage(Math.min(Math.max(Math.ceil(percentage), 0), 100));
      }
    };
    const throttleScroll = enableThrottle ? throttle(handleScroll, throttleWait, throttleOptions) : handleScroll;
    const container = containerRef.current;
    if (container) {
      container.addEventListener("scroll", throttleScroll);
    }
    return () => {
      setScrollPercentage(0);
      if (container) {
        container.removeEventListener("scroll", throttleScroll);
      }
    };
  }, [enableThrottle, throttleWait, throttleOptions]);
  const handleClickButton = (e) => {
    if (buttonProps?.enableProgress === false || scrollPercentage >= 100) {
      return buttonProps?.onClick?.(e);
    }
    if (!containerRef.current) {
      return;
    }
    const { scrollTop, clientHeight } = containerRef.current;
    containerRef.current.scrollTo({
      top: scrollTop + clientHeight
    });
  };
  return /* @__PURE__ */ jsxs("div", { className: classNames(styles["scroll-percentage-card"], className), children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        ref: containerRef,
        className: styles["scroll-container"],
        "data-testid": "scroll-container",
        tabIndex: 0,
        children: /* @__PURE__ */ jsx("div", { className: styles.content, children })
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        className: classNames(
          styles["progress-button-container"],
          scrollPercentage > 0 && scrollPercentage < 100 && styles.inProgress
        ),
        children: /* @__PURE__ */ jsx(
          CurvedButton,
          {
            percentage: scrollPercentage,
            variant: "darkScroll",
            ...buttonProps,
            onClick: handleClickButton,
            children: scrollPercentage >= 100 ? buttonCompletedText : buttonInProgressText
          }
        )
      }
    )
  ] });
};

export { ScrollPercentageCard };
