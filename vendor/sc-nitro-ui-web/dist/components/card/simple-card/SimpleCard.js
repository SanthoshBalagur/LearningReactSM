import { jsxs, jsx } from 'react/jsx-runtime';
import classNames from 'classnames';
import * as React from 'react';
import { generateAnalyticsDataId } from '../../../utils/generateAnalyticsDataId.js';
import styles from './SimpleCard.module.scss.js';

const SimpleCard = React.forwardRef(
  ({ variant = "light", className, title, content, icon, ...props }, ref) => {
    const variantClass = styles[variant];
    const combinedClasses = `${styles.borderedBox} ${styles.row} ${variantClass} ${className ?? ""}`.trim();
    return /* @__PURE__ */ jsxs(
      "div",
      {
        ref,
        className: combinedClasses,
        ...props,
        "data-analytics-id": `simpleCardTitle_${generateAnalyticsDataId(title)}`,
        "data-analytics-check": "yes",
        children: [
          icon ? /* @__PURE__ */ jsx("div", { className: classNames(styles.col, styles.colIcon), children: icon }) : "",
          /* @__PURE__ */ jsxs("div", { className: classNames(styles.col, styles.colExpanded), children: [
            title ? /* @__PURE__ */ jsx("div", { className: styles.title, "data-analytics-text": title, children: title }) : "",
            content ? /* @__PURE__ */ jsx("div", { className: styles.content, children: content }) : ""
          ] })
        ]
      }
    );
  }
);
SimpleCard.displayName = "SimpleCard";

export { SimpleCard };
