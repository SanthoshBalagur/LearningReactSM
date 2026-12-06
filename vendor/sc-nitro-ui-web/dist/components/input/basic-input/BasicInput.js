import { jsxs, Fragment, jsx } from 'react/jsx-runtime';
import classNames from 'classnames';
import React__default, { useState, useId, useEffect } from 'react';
import { hasErrorMessages, renderErrorMessages } from '../../../utils/error-message/index.js';
import { ToolTip } from '../../tool-tip/ToolTip.js';
import styles from './BasicInput.module.scss.js';

const generateTestId = (props) => {
  const testIdParts = [];
  if (props.type) testIdParts.push(`type-${props.type}`);
  return testIdParts.length > 0 ? `input-${testIdParts.join("__")}` : "input-default";
};
const BasicInput = React__default.forwardRef(
  ({
    className = "",
    value: propsValue = "",
    type = "text",
    disabled,
    onChange,
    onKeyUp,
    // Test ID
    "aria-label": ariaLabel,
    "data-testid": dataTestId,
    // Custom Props
    status,
    prefix,
    suffix,
    errMessage,
    hasTooltip,
    tooltipContent,
    tooltipVariant,
    transform,
    maxLength,
    showCharacterCount = false,
    entryVariant = "normal",
    ...props
  }, ref) => {
    const [innerValue, setInnerValue] = useState("");
    const [isComposing, setIsComposing] = useState(false);
    const uniqueId = useId();
    const defaultTestId = generateTestId({
      type,
      ...props
    });
    const finalTestId = dataTestId ?? defaultTestId;
    const getContainerClassName = () => {
      return classNames(
        styles.container,
        entryVariant === "boxField" ? styles.boxStyle : "",
        entryVariant === "normal" ? styles.bottomStyle : "",
        innerValue ? styles.filled : "",
        status === "error" ? styles.error : ""
      );
    };
    const getInputClassName = (additionalClasses) => {
      return classNames(styles.input, className, additionalClasses);
    };
    const handleChange = (event) => {
      let value = event.target.value;
      if (maxLength && typeof maxLength === "number" && maxLength > 0 && value.length > maxLength) {
        value = value.slice(0, maxLength);
      }
      if (transform && !isComposing) {
        const transformedValue = transform(value);
        const transformedEvent = {
          ...event,
          target: {
            ...event.target,
            value: transformedValue
          }
        };
        if (event.target instanceof HTMLInputElement) {
          event.target.value = transformedValue;
        }
        setInnerValue(transformedValue);
        onChange?.(transformedEvent);
      } else {
        setInnerValue(value);
        const updatedEvent = {
          ...event,
          target: {
            ...event.target,
            value
          }
        };
        onChange?.(updatedEvent);
      }
    };
    const handleKeyUp = (event) => {
      if (event.key === "Enter") {
        event.currentTarget.blur();
      }
      onKeyUp?.(event);
    };
    const handleCompositionStart = () => setIsComposing(true);
    const handleCompositionEnd = (event) => {
      setIsComposing(false);
      let value = event.currentTarget.value;
      if (maxLength && typeof maxLength === "number" && maxLength > 0 && value.length > maxLength) {
        value = value.slice(0, maxLength);
      }
      if (transform) {
        value = transform(value);
      }
      setInnerValue(value);
      if (onChange) {
        const syntheticEvent = {
          ...event,
          target: {
            ...event.target,
            value
          }
        };
        onChange(syntheticEvent);
      }
    };
    useEffect(() => {
      let value = propsValue;
      if (maxLength && typeof maxLength === "number" && maxLength > 0 && value.length > maxLength) {
        value = value.slice(0, maxLength);
      }
      setInnerValue(value);
    }, [propsValue, maxLength]);
    const charCount = innerValue.length;
    const showCount = showCharacterCount && typeof maxLength === "number" && maxLength > 0;
    const hasErrors = hasErrorMessages(status, errMessage);
    const inputId = props.id ?? `input-${uniqueId}`;
    const errorId = hasErrors ? `${inputId}-error` : void 0;
    const tooltipId = hasTooltip && tooltipContent ? `${inputId}-tooltip` : void 0;
    const ariaDescribedBy = [errorId, tooltipId, props["aria-describedby"]].filter(Boolean).join(" ") || void 0;
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs(
        "div",
        {
          className: getContainerClassName(),
          "data-testid": "input-container",
          "data-disabled": disabled ? "true" : "false",
          "aria-disabled": disabled ? "true" : "false",
          children: [
            prefix && /* @__PURE__ */ jsx("div", { className: styles.prefixIcon, children: prefix }),
            /* @__PURE__ */ jsxs("div", { className: styles.inputWithCount, children: [
              /* @__PURE__ */ jsx(
                "input",
                {
                  ref,
                  id: inputId,
                  type,
                  disabled,
                  value: innerValue,
                  "aria-label": ariaLabel ?? type,
                  tabIndex: disabled ? -1 : 0,
                  "aria-invalid": status === "error" ? "true" : void 0,
                  "aria-describedby": ariaDescribedBy,
                  "data-testid": finalTestId,
                  className: getInputClassName(),
                  onChange: handleChange,
                  onKeyUp: handleKeyUp,
                  onCompositionStart: handleCompositionStart,
                  onCompositionEnd: handleCompositionEnd,
                  maxLength: typeof maxLength === "number" && maxLength > 0 ? maxLength : void 0,
                  ...props
                }
              ),
              showCount && /* @__PURE__ */ jsxs("div", { className: styles.characterCount, children: [
                charCount,
                " / ",
                maxLength
              ] })
            ] }),
            suffix && /* @__PURE__ */ jsx("div", { className: styles.suffixIcon, children: suffix })
          ]
        }
      ),
      hasTooltip && tooltipContent && /* @__PURE__ */ jsx(ToolTip, { id: tooltipId, content: tooltipContent, variant: tooltipVariant }),
      renderErrorMessages({
        status,
        errMessage,
        errorId
      })
    ] });
  }
);
BasicInput.displayName = "Input";

export { BasicInput };
