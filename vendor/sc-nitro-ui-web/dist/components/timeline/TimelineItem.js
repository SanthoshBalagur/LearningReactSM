import { jsx, jsxs } from 'react/jsx-runtime';
import classNames from 'classnames';
import React__default from 'react';
import k from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/office-editing/Copy.mjs';
import styles from './TimelineItem.module.scss.js';

const StatusNode = ({ status }) => {
  const nodeClasses = classNames(styles.node, {
    [styles.nodeCompleted]: status === "completed",
    [styles.nodeActive]: status === "active",
    [styles.nodeRejected]: status === "rejected",
    [styles.nodePending]: status === "pending"
  });
  const statusLabels = {
    completed: "Completed step",
    active: "Current step",
    rejected: "Failed step",
    pending: "Pending step"
  };
  return /* @__PURE__ */ jsx("div", { className: nodeClasses, role: "img", "aria-label": statusLabels[status] });
};
const TimelineItem = ({
  status = "pending",
  title,
  description,
  children,
  icon,
  className,
  style,
  subCtaText,
  onSubCtaClick,
  infoLabel,
  infoValue,
  onCopyClick,
  isLastItem = false,
  variant = "default",
  "data-testid": dataTestId,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  role = "listitem",
  tabIndex
}) => {
  const timelineItemClasses = classNames(styles.timelineItem, className);
  const statusClasses = classNames(styles.status, styles[status]);
  const titleId = React__default.useId();
  const descId = React__default.useId();
  const contentId = React__default.useId();
  if (variant === "NSTP-AccountOpeningFlow") {
    return /* @__PURE__ */ jsx(
      "div",
      {
        className: classNames(styles.nstpItem, className),
        style,
        "data-testid": dataTestId,
        role,
        "aria-label": ariaLabel ?? (typeof title === "string" ? `Timeline stage: ${title}` : "Timeline stage"),
        tabIndex,
        children: /* @__PURE__ */ jsxs("div", { className: styles.nstpContent, children: [
          title && /* @__PURE__ */ jsx("h3", { className: styles.nstpTitle, id: titleId, children: title }),
          (infoLabel ?? infoValue) && /* @__PURE__ */ jsxs("div", { className: styles.nstpInfoBlock, children: [
            infoLabel && /* @__PURE__ */ jsx("span", { className: styles.nstpInfoLabel, children: infoLabel }),
            /* @__PURE__ */ jsxs("div", { className: styles.nstpInfoValueRow, children: [
              infoValue && /* @__PURE__ */ jsx("span", { className: styles.nstpInfoValue, children: infoValue }),
              onCopyClick && /* @__PURE__ */ jsx(
                "button",
                {
                  className: styles.copyButton,
                  onClick: onCopyClick,
                  type: "button",
                  "aria-label": `Copy ${infoLabel ?? "value"}`,
                  children: /* @__PURE__ */ jsx(k, { width: 24, height: 24 })
                }
              )
            ] })
          ] }),
          description && /* @__PURE__ */ jsx("p", { className: styles.nstpDescription, children: description }),
          children
        ] })
      }
    );
  }
  if (variant === "AccountOpeningFlow") {
    return /* @__PURE__ */ jsxs(
      "div",
      {
        className: classNames(styles.summaryItem, className),
        style,
        "data-testid": dataTestId,
        role,
        "aria-label": ariaLabel ?? (typeof title === "string" ? `Timeline stage: ${title}, Status: ${status}` : `Timeline stage, Status: ${status}`),
        tabIndex,
        children: [
          /* @__PURE__ */ jsxs("div", { className: styles.summaryIconColumn, children: [
            /* @__PURE__ */ jsx("div", { className: styles.summaryIconContainer, children: icon ?? /* @__PURE__ */ jsx(StatusNode, { status }) }),
            !isLastItem && /* @__PURE__ */ jsx("div", { className: styles.summaryDashedLine, "aria-hidden": "true" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: styles.summaryContent, children: [
            title && /* @__PURE__ */ jsx("h3", { className: classNames(styles.summaryTitle, styles[status]), id: titleId, children: title }),
            description && /* @__PURE__ */ jsx("p", { className: styles.summaryDescription, children: description }),
            subCtaText && /* @__PURE__ */ jsx(
              "button",
              {
                className: styles.subCta,
                onClick: onSubCtaClick,
                type: "button",
                "aria-label": typeof title === "string" ? `${subCtaText} for ${title}` : `${subCtaText} for this stage`,
                children: subCtaText
              }
            ),
            (infoLabel ?? infoValue) && /* @__PURE__ */ jsxs("div", { className: styles.infoBlock, children: [
              infoLabel && /* @__PURE__ */ jsx("span", { className: styles.infoLabel, children: infoLabel }),
              /* @__PURE__ */ jsxs("div", { className: styles.infoValueRow, children: [
                infoValue && /* @__PURE__ */ jsx("span", { className: styles.infoValue, children: infoValue }),
                onCopyClick && /* @__PURE__ */ jsx(
                  "button",
                  {
                    className: styles.copyButton,
                    onClick: onCopyClick,
                    type: "button",
                    "aria-label": `Copy ${infoLabel ?? "value"}`,
                    children: /* @__PURE__ */ jsx(k, { width: 24, height: 24 })
                  }
                )
              ] })
            ] }),
            children
          ] })
        ]
      }
    );
  }
  const describedByIds = [
    description ? descId : void 0,
    children ? contentId : void 0,
    ariaDescribedBy
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: timelineItemClasses,
      style,
      "data-testid": dataTestId,
      role,
      "aria-label": ariaLabel ?? (typeof title === "string" ? `Timeline step: ${title}, Status: ${status}` : `Timeline step, Status: ${status}`),
      "aria-describedby": describedByIds.length > 0 ? describedByIds : void 0,
      tabIndex,
      children: [
        /* @__PURE__ */ jsx("div", { className: styles.nodeContainer, children: icon ?? /* @__PURE__ */ jsx(StatusNode, { status }) }),
        /* @__PURE__ */ jsxs("div", { className: styles.content, children: [
          /* @__PURE__ */ jsxs("div", { className: styles.header, children: [
            title && /* @__PURE__ */ jsx("h3", { className: classNames(styles.title, statusClasses), id: titleId, children: title }),
            description && /* @__PURE__ */ jsx("p", { className: styles.description, id: descId, children: description }),
            subCtaText && /* @__PURE__ */ jsx(
              "button",
              {
                className: styles.subCta,
                onClick: onSubCtaClick,
                type: "button",
                "aria-label": typeof title === "string" ? `${subCtaText} for ${title}` : `${subCtaText} for this step`,
                children: subCtaText
              }
            )
          ] }),
          children && /* @__PURE__ */ jsx(
            "div",
            {
              className: styles.additionalContent,
              id: contentId,
              role: "region",
              "aria-label": `Additional step content ${contentId} `,
              children
            }
          )
        ] })
      ]
    }
  );
};

export { TimelineItem };
