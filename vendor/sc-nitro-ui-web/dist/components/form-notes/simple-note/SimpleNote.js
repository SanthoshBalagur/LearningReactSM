import { jsxs, jsx } from 'react/jsx-runtime';
import classNames from 'classnames';
import React__default, { useId } from 'react';
import { ScreenReaderAnnouncer } from '../../screen-reader-announcer/ScreenReaderAnnouncer.js';
import styles from './SimpleNote.module.scss.js';

const SimpleNote = ({
  width = 235,
  height = 31,
  style = {},
  children = "Default Simple Note Text",
  icon,
  variant = "left",
  role = "note",
  "aria-label": ariaLabel,
  live = false,
  iconDescription,
  interactive = false,
  onClick,
  ["data-testid"]: dataTestId = "simple-note"
}) => {
  const uniqueId = useId();
  const contentId = `simple-note-content-${uniqueId}`;
  const baseStyle = {
    width: typeof width === "number" ? `${width}px` : width,
    height: typeof height === "number" ? `${height}px` : height,
    ...style
  };
  const iconWithColor = React__default.useMemo(() => {
    if (!icon || !React__default.isValidElement(icon)) return icon;
    const iconProps = icon.props;
    return React__default.cloneElement(icon, {
      color: iconProps?.color ?? "#0473ea",
      "aria-hidden": "true"
      // Decorative icon, description handled separately
    });
  }, [icon]);
  const noteClass = classNames(styles.simpleNote, {
    [styles.simpleNoteLeft]: variant === "left",
    [styles.simpleNoteRight]: variant === "right",
    [styles.interactive]: interactive
  });
  const getDefaultAriaLabel = () => {
    if (typeof children === "string") {
      return `Simple note: ${children}`;
    }
    return "Simple note";
  };
  const getAriaAttributes = () => {
    const baseAttrs = {
      role: interactive ? "button" : role,
      "aria-label": ariaLabel ?? getDefaultAriaLabel(),
      "data-testid": dataTestId
    };
    if (contentId) {
      baseAttrs["aria-describedby"] = contentId;
    }
    if (live) {
      baseAttrs["aria-live"] = "polite";
      baseAttrs["aria-atomic"] = "true";
    }
    return baseAttrs;
  };
  const handleClick = () => {
    if (interactive && onClick) {
      onClick();
    }
  };
  const handleKeyDown = (event) => {
    if (interactive && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      handleClick();
    }
  };
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: noteClass,
      style: baseStyle,
      onClick: interactive ? handleClick : void 0,
      onKeyDown: interactive ? handleKeyDown : void 0,
      tabIndex: interactive ? 0 : void 0,
      role: interactive ? "button" : role,
      ...getAriaAttributes(),
      children: [
        /* @__PURE__ */ jsxs("div", { className: styles.simpleNoteRow, children: [
          /* @__PURE__ */ jsx("div", { id: contentId, className: styles.simpleNoteContent, children }),
          iconWithColor && /* @__PURE__ */ jsx(
            "span",
            {
              className: styles.simpleNoteIcon,
              role: "img",
              "aria-label": iconDescription ?? "Note icon",
              children: iconWithColor
            }
          )
        ] }),
        live && /* @__PURE__ */ jsx(
          ScreenReaderAnnouncer,
          {
            message: typeof children === "string" ? children : "Note content has been updated",
            priority: "polite"
          }
        )
      ]
    }
  );
};

export { SimpleNote as default };
