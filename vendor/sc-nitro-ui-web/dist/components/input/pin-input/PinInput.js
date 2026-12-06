import { jsxs, jsx } from 'react/jsx-runtime';
import classNames from 'classnames';
import { isEqual } from 'lodash-es';
import React__default, { useState, useRef, useEffect, useImperativeHandle, useId } from 'react';
import y from '../../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/TrustPoint.mjs';
import { hasErrorMessages, renderErrorMessages } from '../../../utils/error-message/index.js';
import styles from './PinInput.module.scss.js';
import { joinPinDigits, areAllValidCharacters, fillPinInputsFromPaste, isValidCharacter } from './utils.js';
import { INPUT_STATUS } from '../types.js';

const PIN_INPUT_PATTERN = {
  /** Only numeric digits (0-9) */
  NUMERIC: "[0-9]*",
  /** Alphanumeric - digits and letters (both uppercase and lowercase) */
  ALPHANUMERIC: "[0-9A-Za-z]*"
};
const MaskIcon = ({ type }) => /* @__PURE__ */ jsxs("div", { className: styles.pinMask, children: [
  type === "TrustPoint" && /* @__PURE__ */ jsx(y, {}),
  type === "CircleSolid" && /* @__PURE__ */ jsx("div", { className: styles.circleSolid })
] });
const PINInput = React__default.forwardRef(
  ({
    length = 6,
    value: propsValue = "",
    autofill = true,
    allowAutoFocus = true,
    disabled = false,
    pinVisibility = false,
    className,
    type = "TrustPoint",
    status,
    errMessage,
    onChange,
    onComplete,
    onBlur,
    pinLabel,
    prefixText,
    "aria-label": ariaLabel = "PIN code input",
    "aria-describedby": ariaDescribedBy,
    getDigitAriaLabel,
    inputMode = "numeric",
    pattern = PIN_INPUT_PATTERN.NUMERIC,
    onBeforeAutoFocus,
    "data-security-keyboard": dataSecurityKeyboard
  }, ref) => {
    const [innerValue, setInnerValue] = useState(
      Array.from({ length }, (_, index) => propsValue[index] || "")
    );
    const inputRef = useRef(Array.from({ length }, () => null));
    const isAutoFocusing = useRef(false);
    const isPasting = useRef(false);
    const justFilledAll = useRef(false);
    const buildContainerClassName = (additionalClasses) => {
      return classNames(
        styles.container,
        pinVisibility ? styles.pinInputShow : styles.pinInputHidden,
        className,
        additionalClasses
      );
    };
    const buildFieldClassName = (index) => {
      return classNames(
        styles.pinField,
        isValidCharacter(innerValue[index], pattern) ? styles.touched : "",
        status === INPUT_STATUS[0] ? styles.error : ""
      );
    };
    const buildSyntheticEvent = (element, value) => {
      if (!element) {
        element = document.createElement("input");
      }
      return {
        type: "change",
        currentTarget: element,
        target: {
          ...element,
          value
        }
      };
    };
    const triggerChange = (array) => {
      const value = joinPinDigits(array);
      const syntheticEvent = buildSyntheticEvent(inputRef.current[0], value);
      onChange?.(syntheticEvent);
    };
    const getTargetCharacter = (index, inputValue, targetArray) => {
      if (index === 0 && inputValue.length > 1) {
        const focusedInputValue = targetArray[index];
        return inputValue.replace(focusedInputValue, "");
      }
      return inputValue.slice(-1);
    };
    const handlePostInputFocus = (targetCharacter, targetValue, index, length2, inputRef2) => {
      if (targetCharacter && targetValue.length === length2) {
        inputRef2.current[index]?.blur();
      } else if (targetCharacter && index < length2 - 1) {
        isAutoFocusing.current = true;
        inputRef2.current[index + 1]?.focus();
      }
    };
    const handleMultiCharacterInput = (index, inputValue, targetArray) => {
      const currentValue = targetArray[index] || "";
      const newChars = inputValue.replace(currentValue, "");
      const chars = [...newChars];
      if (!areAllValidCharacters(chars, pattern)) {
        return;
      }
      let fillIndex = index;
      for (const char of chars) {
        if (fillIndex >= length) break;
        targetArray[fillIndex] = char;
        fillIndex++;
      }
      const targetValue = joinPinDigits(targetArray);
      setInnerValue(targetArray);
      triggerChange(targetArray);
      if (fillIndex < length) {
        isAutoFocusing.current = true;
        inputRef.current[fillIndex]?.focus();
      } else if (targetValue.length === length) {
        inputRef.current[length - 1]?.blur();
      }
    };
    const handleSingleCharacterInput = (index, inputValue, targetArray) => {
      const targetCharacter = getTargetCharacter(index, inputValue, targetArray);
      if (targetCharacter && !isValidCharacter(targetCharacter, pattern)) {
        return;
      }
      targetArray[index] = targetCharacter || "";
      const targetValue = joinPinDigits(targetArray);
      setInnerValue(targetArray);
      triggerChange(targetArray);
      handlePostInputFocus(targetCharacter, targetValue, index, length, inputRef);
    };
    const handleChange = (index, event) => {
      event?.preventDefault();
      if (isPasting.current) {
        isPasting.current = false;
        return;
      }
      const inputValue = event.target.value;
      const firstEmptyIndex = innerValue.indexOf("");
      if (firstEmptyIndex !== -1 && index !== firstEmptyIndex) {
        return;
      }
      const targetArray = [...innerValue];
      if (inputValue.length > 1 && autofill) {
        handleMultiCharacterInput(index, inputValue, targetArray);
      } else if (inputValue.length === 1 || !autofill) {
        handleSingleCharacterInput(index, inputValue, targetArray);
      }
    };
    const handleFocus = (event) => {
      const input = event.target;
      requestAnimationFrame(() => {
        input.selectionStart = input.selectionEnd = input.value.length;
      });
    };
    const handleKeyDown = (index, event) => {
      if (event.key === "Backspace") {
        event.preventDefault();
        const targetValue = [...innerValue];
        if (innerValue[index]) {
          targetValue[index] = "";
          setInnerValue(targetValue);
          triggerChange(targetValue);
        } else if (index > 0) {
          targetValue[index - 1] = "";
          isAutoFocusing.current = true;
          inputRef.current[index - 1]?.focus();
          setInnerValue(targetValue);
          triggerChange(targetValue);
        }
      }
    };
    const handleAutofillFocus = (index, filledCount, length2, inputRef2) => {
      for (let i = index; i < index + filledCount && i < length2; i++) {
        inputRef2.current[i]?.blur();
      }
      const nextEmptyIndex = index + filledCount;
      if (nextEmptyIndex < length2) {
        isAutoFocusing.current = true;
        inputRef2.current[nextEmptyIndex]?.focus();
      }
    };
    const handleInput = (index, event) => {
      event.preventDefault();
      const pasteValue = event.currentTarget.value;
      if (pasteValue.length <= 1) return;
      isPasting.current = true;
      if (!autofill) {
        event.currentTarget.value = innerValue[index] || "";
        isPasting.current = false;
        return;
      }
      const firstEmptyIndex = innerValue.indexOf("");
      if (index !== firstEmptyIndex) {
        event.currentTarget.value = innerValue[index] || "";
        isPasting.current = false;
        return;
      }
      const pasteArray = [...pasteValue].slice(0, length);
      if (!areAllValidCharacters(pasteArray, pattern)) {
        event.currentTarget.value = innerValue[index] || "";
        isPasting.current = false;
        return;
      }
      const { newInnerValue, filledCount } = fillPinInputsFromPaste(
        index,
        pasteArray,
        innerValue,
        length
      );
      const allFilled = newInnerValue.every((v) => v !== "");
      justFilledAll.current = allFilled;
      setInnerValue(newInnerValue);
      triggerChange(newInnerValue);
      const currentElement = event.currentTarget;
      handleAutofillFocus(index, filledCount, length, inputRef);
      if (allFilled) {
        setTimeout(() => {
          currentElement?.blur();
        }, 0);
      }
    };
    const handleInputBlur = (event) => {
      setTimeout(() => {
        const isStillFocused = inputRef.current.includes(
          document.activeElement
        );
        if (!isStillFocused && typeof onBlur === "function") {
          const pinValue = innerValue.join("");
          onBlur({ ...event, target: { ...event.target, value: pinValue } });
        }
      }, 0);
    };
    const handleInputFocus = (index, event) => {
      if (isAutoFocusing.current) {
        isAutoFocusing.current = false;
        if (justFilledAll.current && index === length - 1) {
          justFilledAll.current = false;
        }
        handleFocus(event);
        return;
      }
      if (justFilledAll.current) {
        justFilledAll.current = false;
        if (index === length - 1) {
          handleFocus(event);
          return;
        }
        event.currentTarget.blur();
        isAutoFocusing.current = true;
        inputRef.current[length - 1]?.focus();
        return;
      }
      const firstEmptyIndex = innerValue.indexOf("");
      if (firstEmptyIndex === -1) {
        if (index === length - 1) {
          handleFocus(event);
          return;
        }
        event.currentTarget.blur();
        isAutoFocusing.current = true;
        inputRef.current[length - 1]?.focus();
        return;
      }
      if (index !== firstEmptyIndex) {
        event.currentTarget.blur();
        isAutoFocusing.current = true;
        inputRef.current[firstEmptyIndex]?.focus();
        return;
      }
      handleFocus(event);
    };
    useEffect(() => {
      const value = joinPinDigits(innerValue);
      if (value.length === length) {
        onComplete?.(value);
      }
    }, [innerValue, pinVisibility]);
    useEffect(() => {
      if (propsValue != void 0) {
        const newInnerValue = Array.from({ length }, (_, index) => propsValue[index] ?? "");
        if (isEqual(newInnerValue, innerValue)) return;
        setInnerValue(newInnerValue);
      }
    }, [length, propsValue]);
    useEffect(() => {
      if (allowAutoFocus) {
        void onBeforeAutoFocus?.();
        inputRef?.current[0]?.focus();
      }
    }, [allowAutoFocus]);
    useImperativeHandle(ref, () => ({
      clear: () => {
        setInnerValue(Array.from({ length }, () => ""));
      }
    }));
    const hasErrors = hasErrorMessages(status, errMessage);
    const uniqueId = useId();
    const errorId = hasErrors ? `pin-input-error-${uniqueId}` : void 0;
    return /* @__PURE__ */ jsxs(
      "div",
      {
        className: styles.pinInputWrapper,
        "data-disabled": disabled ? "true" : "false",
        "aria-disabled": disabled ? "true" : "false",
        children: [
          pinLabel && /* @__PURE__ */ jsx("div", { className: styles.pinLabel, children: pinLabel }),
          /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center" }, children: [
            prefixText && /* @__PURE__ */ jsx("div", { className: styles.prefixText, children: prefixText }),
            /* @__PURE__ */ jsx(
              "div",
              {
                className: buildContainerClassName(),
                role: "group",
                "aria-label": ariaLabel,
                "aria-describedby": ariaDescribedBy,
                children: Array.from({ length }, (_, index) => /* @__PURE__ */ jsxs("div", { className: styles.pinInput, children: [
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      "data-security-keyboard": dataSecurityKeyboard,
                      type: "text",
                      inputMode,
                      pattern,
                      maxLength: length,
                      disabled,
                      className: buildFieldClassName(index),
                      value: innerValue[index],
                      autoComplete: "one-time-code",
                      "aria-label": getDigitAriaLabel?.(index, length) ?? `PIN digit ${index + 1} of ${length}`,
                      onChange: (event) => handleChange(index, event),
                      onFocus: (event) => handleInputFocus(index, event),
                      onBlur: handleInputBlur,
                      onKeyDown: (event) => handleKeyDown(index, event),
                      onInput: (event) => handleInput(index, event),
                      ref: (ref2) => inputRef.current[index] = ref2
                    }
                  ),
                  innerValue[index] && !pinVisibility && /* @__PURE__ */ jsx(MaskIcon, { type })
                ] }, index))
              }
            )
          ] }),
          renderErrorMessages({ status, errMessage, errorId })
        ]
      }
    );
  }
);
PINInput.displayName = "PINInput";

export { PINInput, PIN_INPUT_PATTERN };
