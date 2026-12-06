import { jsx } from 'react/jsx-runtime';
import classNames from 'classnames';
import { motion } from 'motion/react';
import { useState, useEffect, useMemo } from 'react';
import styles from './ProgressBar.module.scss.js';

const designScreenWidth = 402;
const getScreenWidth = (offset = 0) => {
  const screenWidth = typeof window !== "undefined" && window.innerWidth ? window.innerWidth : designScreenWidth;
  return Math.max(0, screenWidth - offset);
};
const offsetPosition = 8;
const getRealDistance = (data, screenWidth) => {
  if (screenWidth >= designScreenWidth) {
    return `${data}px`;
  }
  return `${data / designScreenWidth * 100}vw`;
};
const ProgressBar = ({
  percent,
  "aria-label": ariaLabel = "Form progress",
  widthOffset = 0,
  isDesktop = false
}) => {
  const [progressWith, setProgressWith] = useState(() => getScreenWidth(widthOffset));
  useEffect(() => {
    const handleResize = () => setProgressWith(getScreenWidth(widthOffset));
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [widthOffset]);
  const baseStyle = useMemo(
    () => ({
      "--progress-width": `calc(${progressWith}px + ${getRealDistance(offsetPosition, progressWith)} + ${getRealDistance(offsetPosition, progressWith)})`,
      "--progress-offset-top": `-${getRealDistance(offsetPosition, progressWith)}`,
      "--progress-offset-left": `-${getRealDistance(offsetPosition, progressWith)}`
    }),
    [progressWith, percent]
  );
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: "progressbar",
      "aria-label": ariaLabel,
      "aria-valuenow": percent,
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      "data-testid": "progress-bar-base",
      className: classNames(styles.base, isDesktop && styles.isDesktop),
      style: baseStyle,
      children: /* @__PURE__ */ jsx(
        motion.div,
        {
          "data-testid": "progress-bar-center",
          className: styles.progressInfo,
          style: {
            "--progress-info-radius": `0 ${getRealDistance(offsetPosition, progressWith)} 0 0`,
            "--progress-info-offset-left": `${getRealDistance(offsetPosition, progressWith)}`
          },
          animate: { width: `${percent * progressWith / 100}px` },
          transition: { duration: 0.3 }
        }
      )
    }
  );
};

export { ProgressBar };
