import { jsx, jsxs, Fragment } from 'react/jsx-runtime';
import classNames from 'classnames';
import React__default from 'react';
import styles from './Timeline.module.scss.js';

const Timeline = ({
  children,
  status = "pending",
  title,
  content,
  icon,
  mainNodeClassName,
  mainNodeStyle,
  showDashedLine = true,
  className,
  style,
  "data-testid": dataTestId,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  role = "region",
  headingLevel = 2,
  variant = "default",
  heading
}) => {
  const isAccountOpeningFlow = variant === "AccountOpeningFlow";
  const isNstpAccountOpeningFlow = variant === "NSTP-AccountOpeningFlow";
  const isItemFirstVariant = isAccountOpeningFlow || isNstpAccountOpeningFlow;
  const timelineClasses = classNames(styles.timeline, className, {
    [styles.nstpTimeline]: isNstpAccountOpeningFlow
  });
  const titleId = React__default.useId();
  const contentId = React__default.useId();
  const HeadingComponent = `h${headingLevel}`;
  const enhancedChildren = children && // eslint-disable-next-line
  React__default.Children.map(children, (child) => {
    if (!React__default.isValidElement(child)) return child;
    if (isItemFirstVariant) {
      return React__default.cloneElement(child, {
        ...child.props,
        status,
        variant
      });
    }
    return React__default.cloneElement(child, {
      ...child.props,
      status
    });
  });
  const ariaAttributes = {
    "aria-label": ariaLabel ?? (title ? void 0 : `Timeline with status: ${status}`),
    "aria-labelledby": ariaLabelledBy ?? (title ? titleId : void 0),
    "aria-describedby": ariaDescribedBy ?? (content ? contentId : void 0),
    role
  };
  return /* @__PURE__ */ jsx("div", { className: timelineClasses, style, "data-testid": dataTestId, ...ariaAttributes, children: isItemFirstVariant ? /* @__PURE__ */ jsxs(Fragment, { children: [
    heading && isAccountOpeningFlow && /* @__PURE__ */ jsx(HeadingComponent, { className: styles.summaryHeading, id: titleId, children: heading }),
    /* @__PURE__ */ jsx(
      "div",
      {
        role: "list",
        "aria-label": "Timeline stages",
        className: isNstpAccountOpeningFlow ? styles.nstpStages : void 0,
        children: enhancedChildren
      }
    )
  ] }) : (
    /* ── default variant ── */
    /* @__PURE__ */ jsxs("div", { className: styles.contentArea, children: [
      /* @__PURE__ */ jsxs("div", { className: classNames(styles.timelineMainItem, styles[status]), children: [
        /* @__PURE__ */ jsx("div", { className: styles.mainNodeContainer, children: /* @__PURE__ */ jsx(
          "div",
          {
            className: classNames(styles.mainNode, styles[status], mainNodeClassName),
            style: mainNodeStyle,
            role: "img",
            "aria-label": `Timeline status: ${status}`,
            children: icon
          }
        ) }),
        /* @__PURE__ */ jsxs("div", { className: styles.mainContentContainer, children: [
          title && /* @__PURE__ */ jsx(HeadingComponent, { className: styles.mainTitle, id: titleId, children: title }),
          content && /* @__PURE__ */ jsx("div", { className: styles.mainContent, id: contentId, children: content })
        ] })
      ] }),
      showDashedLine && children && /* @__PURE__ */ jsx(
        "div",
        {
          className: classNames(styles.mainLineContainer, styles[`${status}Line`]),
          "aria-hidden": "true",
          children: /* @__PURE__ */ jsx("div", { className: classNames(styles.mainDashedLine, styles[`${status}DashedLine`]) })
        }
      ),
      enhancedChildren && /* @__PURE__ */ jsx("div", { role: "list", "aria-label": "Timeline steps", children: enhancedChildren })
    ] })
  ) });
};

export { Timeline };
