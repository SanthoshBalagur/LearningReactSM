import { jsxs, jsx } from 'react/jsx-runtime';
import classNames from 'classnames';
import React__default, { useState, useEffect } from 'react';
import styles from './Textarea.module.scss.js';

const generateTestId = () => {
  return "textarea-default";
};
const Textarea = React__default.forwardRef(
  ({
    className = "",
    value = "",
    disabled,
    onChange,
    onKeyUp,
    // Test ID
    "aria-label": ariaLabel,
    "data-testid": dataTestId,
    // Custom Props
    status,
    transform,
    rows,
    cols,
    maxLength,
    minLength,
    showCharacterCount = false,
    "aria-describedby": ariaDescribedBy,
    errMessage,
    ...props
  }, ref) => {
    const [innerValue, setInnerValue] = useState("");
    const [isComposing, setIsComposing] = useState(false);
    const defaultTestId = generateTestId();
    const finalTestId = dataTestId ?? defaultTestId;
    const getContainerClassName = () => {
      return classNames(
        styles.container,
        innerValue ? styles.filled : "",
        status === "error" ? styles.error : ""
      );
    };
    const getInputClassName = (additionalClasses) => {
      return classNames(styles.textareacontent, className, additionalClasses);
    };
    const handleChange = (event) => {
      const value2 = event.target.value;
      if (maxLength && value2.length > maxLength) {
        return;
      }
      if (transform && !isComposing) {
        const transformedEvent = {
          ...event,
          target: {
            ...event.target,
            value: transform(event.target.value)
          }
        };
        if (event.target instanceof HTMLTextAreaElement) {
          event.target.value = transformedEvent.target.value;
        }
        setInnerValue(event.target.value);
        onChange?.(transformedEvent);
      } else {
        setInnerValue(event.target.value);
        onChange?.(event);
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
      let value2 = event.currentTarget.value;
      if (transform) {
        value2 = transform(value2);
      }
      setInnerValue(value2);
      if (onChange) {
        const syntheticEvent = {
          ...event,
          target: {
            ...event.target,
            value: value2
          }
        };
        onChange(syntheticEvent);
      }
    };
    useEffect(() => {
      setInnerValue(value);
    }, [value]);
    const uniqueId = React__default.useId();
    const textareaId = `textarea-${uniqueId}`;
    const errorText = errMessage;
    const errorId = status === "error" && errorText ? `${textareaId}-error` : void 0;
    const counterId = showCharacterCount ? `${textareaId}-counter` : void 0;
    const describedByIds = [errorId, counterId, ariaDescribedBy].filter(Boolean).join(" ") || void 0;
    return /* @__PURE__ */ jsxs(
      "div",
      {
        className: getContainerClassName(),
        "data-disabled": disabled ? "true" : "false",
        "aria-disabled": disabled ? "true" : "false",
        children: [
          /* @__PURE__ */ jsx(
            "textarea",
            {
              id: textareaId,
              disabled,
              value: innerValue,
              "aria-label": ariaLabel,
              "aria-describedby": describedByIds,
              "aria-invalid": status === "error" ? "true" : void 0,
              "data-testid": finalTestId,
              className: getInputClassName(),
              onChange: handleChange,
              onKeyUp: handleKeyUp,
              onCompositionStart: handleCompositionStart,
              onCompositionEnd: handleCompositionEnd,
              rows,
              cols,
              maxLength: typeof maxLength === "number" && maxLength > 0 ? maxLength : void 0,
              minLength,
              ref,
              ...props
            }
          ),
          showCharacterCount && typeof maxLength === "number" && maxLength > 0 && /* @__PURE__ */ jsxs(
            "div",
            {
              id: counterId,
              className: styles.charactercounter,
              "aria-live": "polite",
              "aria-atomic": "true",
              children: [
                innerValue.length,
                " / ",
                maxLength
              ]
            }
          )
        ]
      }
    );
  }
);
Textarea.displayName = "Textarea";

export { Textarea };
