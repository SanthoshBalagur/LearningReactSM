import { jsx } from 'react/jsx-runtime';
import classNames from 'classnames';
import React__default, { useRef, useState, useCallback, useMemo } from 'react';
import { useKeyboardNavigation } from '../../utils/a11y/useKeyboardNavigation.js';
import styles from './RadioGroup.module.scss.js';
import { RadioGroupContext } from './RadioGroupContext.js';

const generateTestId = (props) => {
  const parts = [];
  if (props.orientation && props.orientation !== "vertical") {
    parts.push(`orientation-${props.orientation}`);
  }
  if (props.disabled) parts.push("disabled");
  return parts.length > 0 ? `radio-group-${parts.join("__")}` : "radio-group-default";
};
const RadioGroup = React__default.forwardRef(
  ({
    name,
    value: valueProp,
    defaultValue,
    onChange,
    orientation = "vertical",
    disabled = false,
    required = false,
    loop = true,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "data-testid": dataTestId,
    children,
    className,
    enableKeyboardNavigation,
    onKeyDown: originalOnKeyDown,
    errMessage: _errMessage,
    status: _status,
    entryVariant = "normal",
    ...props
  }, ref) => {
    const isKeyboardNavEnabled = enableKeyboardNavigation ?? false;
    const radioRegistry = useRef(/* @__PURE__ */ new Map());
    const [registryVersion, setRegistryVersion] = useState(0);
    const [internalValue, setInternalValue] = useState(defaultValue);
    const isControlled = valueProp !== void 0;
    const currentValue = isControlled ? valueProp : internalValue;
    const handleValueChange = useCallback(
      (newValue) => {
        if (!isControlled) {
          setInternalValue(newValue);
        }
        onChange?.(newValue);
      },
      [isControlled, onChange]
    );
    const registerRadio = useCallback(
      (radioValue, radioRef) => {
        radioRegistry.current.set(radioValue, radioRef);
        setRegistryVersion((v) => v + 1);
      },
      []
    );
    const unregisterRadio = useCallback((radioValue) => {
      radioRegistry.current.delete(radioValue);
      setRegistryVersion((v) => v + 1);
    }, []);
    const getRadioValues = useCallback(() => {
      return [...radioRegistry.current.keys()];
    }, []);
    const getRadioRef = useCallback(
      (radioValue) => {
        return radioRegistry.current.get(radioValue);
      },
      []
    );
    const getEnabledRadioValues = useCallback(() => {
      return getRadioValues().filter((v) => {
        const radioRef = radioRegistry.current.get(v);
        return radioRef?.current && !radioRef.current.disabled;
      });
    }, [getRadioValues]);
    const focusRadio = useCallback((radioValue) => {
      const radioRef = radioRegistry.current.get(radioValue);
      radioRef?.current?.focus();
    }, []);
    const navigationItems = useMemo(() => {
      const enabledValues = getEnabledRadioValues();
      return enabledValues.map((radioValue) => ({
        id: radioValue,
        element: radioRegistry.current.get(radioValue)?.current ?? null
      }));
    }, [getEnabledRadioValues, registryVersion]);
    const handleActivation = useCallback(
      (item) => {
        const radioValue = item.id;
        handleValueChange(radioValue);
        focusRadio(radioValue);
      },
      [handleValueChange, focusRadio]
    );
    const { handleKeyDown: a11yHandleKeyDown } = useKeyboardNavigation({
      items: navigationItems,
      currentIndex: currentValue ? navigationItems.findIndex((item) => item.id === currentValue) : -1,
      direction: orientation === "horizontal" ? "horizontal" : "vertical",
      wrap: loop,
      enableKeyboardNavigation: isKeyboardNavEnabled,
      originalOnKeyDown,
      enabledKeys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End"],
      onFocusChange: handleActivation
      // This is called when navigating with arrow keys
    });
    const handleKeyDown = useCallback(
      (event) => {
        a11yHandleKeyDown(event);
      },
      [a11yHandleKeyDown]
    );
    const contextValue = useMemo(
      () => ({
        name,
        value: currentValue,
        disabled,
        required,
        orientation,
        entryVariant,
        onValueChange: handleValueChange,
        registerRadio,
        unregisterRadio,
        getRadioValues,
        getRadioRef
      }),
      [
        name,
        currentValue,
        disabled,
        required,
        orientation,
        entryVariant,
        handleValueChange,
        registerRadio,
        unregisterRadio,
        getRadioValues,
        getRadioRef
      ]
    );
    const containerClasses = classNames(
      styles.radioGroup,
      {
        [styles.radioGroupVertical]: orientation === "vertical",
        [styles.radioGroupHorizontal]: orientation === "horizontal"
      },
      className
    );
    const defaultTestId = generateTestId({ orientation, disabled });
    const finalTestId = dataTestId ?? defaultTestId;
    return /* @__PURE__ */ jsx(RadioGroupContext.Provider, { value: contextValue, children: /* @__PURE__ */ jsx(
      "div",
      {
        ref,
        role: "radiogroup",
        tabIndex: -1,
        "aria-label": ariaLabel,
        "aria-labelledby": ariaLabelledBy,
        "data-testid": finalTestId,
        className: containerClasses,
        onKeyDown: handleKeyDown,
        "data-disabled": disabled ? "true" : "false",
        "aria-disabled": disabled ? "true" : "false",
        ...props,
        children
      }
    ) });
  }
);
RadioGroup.displayName = "RadioGroup";

export { RadioGroup };
