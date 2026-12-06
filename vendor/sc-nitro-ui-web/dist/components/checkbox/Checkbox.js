import { jsxs, Fragment, jsx } from 'react/jsx-runtime';
import classNames from 'classnames';
import React__default, { useRef, useId, useState, useEffect, useCallback } from 'react';
import { ScreenReaderAnnouncer } from '../screen-reader-announcer/ScreenReaderAnnouncer.js';
import styles from './Checkbox.module.scss.js';
import { useCheckboxGroup } from './CheckboxGroupContext.js';

const ClassicUncheckedIcon = () => /* @__PURE__ */ jsx(
  "svg",
  {
    xmlns: "http://www.w3.org/2000/svg",
    width: "24",
    height: "24",
    viewBox: "0 0 24 24",
    fill: "none",
    className: styles.checkboxIcon,
    children: /* @__PURE__ */ jsx("circle", { cx: "12", cy: "12", r: "11", stroke: "var(--sc-grey-50, #B2B2B2)", strokeWidth: "2" })
  }
);
const ClassicCheckedIcon = ({ fillColor }) => /* @__PURE__ */ jsxs(
  "svg",
  {
    xmlns: "http://www.w3.org/2000/svg",
    width: "24",
    height: "24",
    viewBox: "0 0 24 24",
    fill: "none",
    className: styles.checkboxIcon,
    children: [
      /* @__PURE__ */ jsx("circle", { cx: "12", cy: "12", r: "12", fill: fillColor ?? "var(--sc-green-main, #00A758)" }),
      /* @__PURE__ */ jsx(
        "path",
        {
          d: "M7 12.5L10.5 16L17 9",
          stroke: "white",
          strokeWidth: "2",
          strokeLinecap: "round",
          strokeLinejoin: "round"
        }
      )
    ]
  }
);
const CheckmarkUncheckedIcon = () => /* @__PURE__ */ jsxs(
  "svg",
  {
    xmlns: "http://www.w3.org/2000/svg",
    width: "24",
    height: "24",
    viewBox: "0 0 24 24",
    fill: "none",
    className: styles.checkboxIcon,
    children: [
      /* @__PURE__ */ jsx("rect", { width: "24", height: "24", fill: "none" }),
      /* @__PURE__ */ jsx(
        "path",
        {
          d: "M10 1H23V14C23 18.9706 18.9706 23 14 23H10C5.02944 23 1 18.9706 1 14V10C1 5.02944 5.02944 1 10 1Z",
          stroke: "var(--sc-grey-50, #B2B2B2)",
          strokeWidth: "2"
        }
      )
    ]
  }
);
const CheckmarkCheckedIcon = ({ fillColor }) => /* @__PURE__ */ jsxs(
  "svg",
  {
    xmlns: "http://www.w3.org/2000/svg",
    width: "24",
    height: "24",
    viewBox: "0 0 24 24",
    fill: "none",
    className: styles.checkboxIcon,
    children: [
      /* @__PURE__ */ jsx(
        "rect",
        {
          width: "24",
          height: "24",
          rx: "10",
          fill: fillColor ?? "var(--sc-green-main, #38D200)",
          style: { borderRadius: "10px 0 10px 10px" }
        }
      ),
      /* @__PURE__ */ jsx(
        "path",
        {
          d: "M10 0H24V14C24 19.5228 19.5228 24 14 24H10C4.47715 24 0 19.5228 0 14V10C0 4.47715 4.47715 0 10 0Z",
          fill: fillColor ?? "var(--sc-green-main, #38D200)"
        }
      ),
      /* @__PURE__ */ jsx(
        "path",
        {
          d: "M17.5 8.50032L10.5 15.5L7 12.0003",
          stroke: "white",
          strokeWidth: "2",
          strokeLinecap: "round",
          strokeLinejoin: "round"
        }
      )
    ]
  }
);
const renderClassicIcon = (isChecked, icon, iconChecked, fillColor) => {
  if (icon !== void 0 || iconChecked !== void 0) {
    const customIcon = isChecked ? iconChecked : icon;
    if (React__default.isValidElement(customIcon)) {
      return React__default.cloneElement(customIcon, {
        className: styles.checkboxIcon
      });
    }
  }
  return isChecked ? /* @__PURE__ */ jsx(ClassicCheckedIcon, { fillColor }) : /* @__PURE__ */ jsx(ClassicUncheckedIcon, {});
};
const renderCheckmarkUncheckedIcon = () => {
  return /* @__PURE__ */ jsx(CheckmarkUncheckedIcon, {});
};
const renderCheckmarkCheckedIcon = (fillColor) => {
  return /* @__PURE__ */ jsx(CheckmarkCheckedIcon, { fillColor });
};
const generateTestId = (props) => {
  const parts = [];
  if (props.checked) parts.push("checked");
  if (props.disabled) parts.push("disabled");
  return parts.length > 0 ? `checkbox-${parts.join("__")}` : "checkbox-default";
};
const getTabIndex = (isInGroup, value, groupContext) => {
  if (!isInGroup) {
    return 0;
  }
  const allValues = groupContext.getCheckboxValues();
  const firstEnabledValue = allValues.find((v) => {
    const checkboxRef = groupContext.getCheckboxRef(v);
    return checkboxRef?.current && !checkboxRef.current.disabled;
  });
  return value === firstEnabledValue ? 0 : -1;
};
const Checkbox = React__default.forwardRef(
  ({
    variant = "checkmark",
    value,
    checked: checkedProp,
    defaultChecked,
    onChange,
    icon,
    iconChecked,
    disabled: disabledProp = false,
    required: requiredProp = false,
    name: nameProp,
    "aria-label": ariaLabel,
    "aria-describedby": ariaDescribedBy,
    "aria-labelledby": ariaLabelledBy,
    "aria-errormessage": ariaErrorMessage,
    "aria-required": ariaRequired,
    "aria-invalid": ariaInvalid,
    "data-testid": dataTestId,
    children,
    className,
    containerStyle,
    entryVariant: boxVariantProp = "normal",
    enableAnnouncements = true,
    announcementPriority = "polite",
    checkedAnnouncementText,
    uncheckedAnnouncementText,
    title,
    status: _status,
    errMessage: _errMessage,
    checkboxFillColor,
    ...props
  }, forwardedRef) => {
    const groupContext = useCheckboxGroup();
    const internalRef = useRef(null);
    const ref = forwardedRef || internalRef;
    const generatedId = useId();
    const inputId = props.id ?? `checkbox-${generatedId}`;
    const announcementTimeoutRef = useRef();
    const [announcement, setAnnouncement] = useState();
    const isInGroup = groupContext !== null;
    const name = isInGroup ? groupContext.name : nameProp;
    const disabled = isInGroup ? groupContext.disabled || disabledProp : disabledProp;
    const required = isInGroup ? groupContext.required || requiredProp : requiredProp;
    const entryVariant = isInGroup ? groupContext.entryVariant ?? boxVariantProp : boxVariantProp;
    const isChecked = isInGroup && value ? groupContext.value.includes(value) : checkedProp ?? void 0;
    const resolvedAriaLabel = ariaLabel ?? title ?? "Checkbox";
    useEffect(() => {
      return () => {
        if (announcementTimeoutRef.current) {
          clearTimeout(announcementTimeoutRef.current);
        }
      };
    }, []);
    useEffect(() => {
      if (isInGroup && value && ref) {
        groupContext.registerCheckbox(value, ref);
        return () => {
          groupContext.unregisterCheckbox(value);
        };
      }
    }, [isInGroup, value, ref, groupContext]);
    const handleChange = useCallback(
      (event) => {
        if (disabled) return;
        const newChecked = event.target.checked;
        if (enableAnnouncements) {
          const announcementText = newChecked ? checkedAnnouncementText ?? `${resolvedAriaLabel} checked` : uncheckedAnnouncementText ?? `${resolvedAriaLabel} unchecked`;
          setAnnouncement(announcementText);
          if (announcementTimeoutRef.current) {
            clearTimeout(announcementTimeoutRef.current);
          }
          announcementTimeoutRef.current = setTimeout(() => {
            setAnnouncement(void 0);
            announcementTimeoutRef.current = void 0;
          }, 100);
        }
        if (isInGroup && value) {
          groupContext.onValueChange(value, newChecked);
        } else if (onChange) {
          onChange(event);
        }
      },
      [
        disabled,
        enableAnnouncements,
        resolvedAriaLabel,
        checkedAnnouncementText,
        uncheckedAnnouncementText,
        isInGroup,
        value,
        groupContext,
        onChange
      ]
    );
    const containerClasses = classNames(
      styles.checkboxContainer,
      {
        [styles.boxField]: entryVariant === "boxField",
        [styles.boxFieldChecked]: entryVariant === "boxField" && isChecked
      },
      className
    );
    const defaultTestId = generateTestId({
      checked: isChecked,
      disabled
    });
    const finalTestId = dataTestId ?? defaultTestId;
    const tabIndex = getTabIndex(isInGroup, value, groupContext);
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs(
        "label",
        {
          className: containerClasses,
          "data-testid": finalTestId,
          style: containerStyle,
          "data-disabled": disabled ? "true" : "false",
          "aria-disabled": disabled ? "true" : "false",
          children: [
            /* @__PURE__ */ jsx(
              "input",
              {
                ref,
                type: "checkbox",
                id: inputId,
                name,
                value,
                checked: isChecked,
                defaultChecked: isInGroup ? void 0 : defaultChecked,
                disabled,
                required,
                "aria-label": resolvedAriaLabel,
                "aria-describedby": ariaDescribedBy,
                "aria-labelledby": ariaLabelledBy,
                "aria-errormessage": ariaErrorMessage,
                "aria-required": ariaRequired,
                "aria-invalid": ariaInvalid,
                tabIndex: disabled ? -1 : tabIndex,
                className: styles.checkboxInput,
                onChange: disabled ? void 0 : handleChange,
                ...props
              }
            ),
            entryVariant === "normal" ? /* @__PURE__ */ jsxs("span", { className: styles.checkboxIndicator, "aria-hidden": "true", children: [
              variant === "classic" && renderClassicIcon(!!isChecked, icon, iconChecked, checkboxFillColor),
              variant !== "classic" && !isChecked && renderCheckmarkUncheckedIcon(),
              variant !== "classic" && isChecked && renderCheckmarkCheckedIcon(checkboxFillColor)
            ] }) : null,
            children && /* @__PURE__ */ jsx(
              "span",
              {
                className: classNames(styles.checkboxLabel, {
                  [styles.checkboxLabelBox]: entryVariant === "boxField"
                }),
                children
              }
            )
          ]
        }
      ),
      /* @__PURE__ */ jsx(ScreenReaderAnnouncer, { message: announcement, priority: announcementPriority })
    ] });
  }
);
Checkbox.displayName = "Checkbox";

export { Checkbox };
