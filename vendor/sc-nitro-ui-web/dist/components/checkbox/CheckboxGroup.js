import { jsx } from 'react/jsx-runtime';
import classNames from 'classnames';
import React__default, { useRef, useState, useCallback, useMemo } from 'react';
import { useKeyboardNavigation } from '../../utils/a11y/useKeyboardNavigation.js';
import styles from './CheckboxGroup.module.scss.js';
import { CheckboxGroupContext } from './CheckboxGroupContext.js';

const generateTestId = (props) => {
  const parts = [];
  if (props.orientation && props.orientation !== "vertical") {
    parts.push(`orientation-${props.orientation}`);
  }
  if (props.disabled) parts.push("disabled");
  return parts.length > 0 ? `checkbox-group-${parts.join("__")}` : "checkbox-group-default";
};
const CheckboxGroup = React__default.forwardRef(
  ({
    name,
    value: valueProp,
    defaultValue = [],
    onChange,
    orientation = "vertical",
    disabled = false,
    required = false,
    loop = true,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "data-testid": dataTestId,
    entryVariant = "normal",
    children,
    className,
    enableKeyboardNavigation,
    onKeyDown: originalOnKeyDown,
    status: _status,
    errMessage: _errMessage,
    ...props
  }, ref) => {
    const isKeyboardNavEnabled = enableKeyboardNavigation ?? false;
    const checkboxRegistry = useRef(/* @__PURE__ */ new Map());
    const [registryVersion, setRegistryVersion] = useState(0);
    const [internalValue, setInternalValue] = useState(defaultValue);
    const isControlled = valueProp !== void 0;
    const currentValue = isControlled ? valueProp : internalValue;
    const handleValueChange = useCallback(
      (checkboxValue, checked) => {
        const newValue = checked ? [...currentValue, checkboxValue] : currentValue.filter((v) => v !== checkboxValue);
        if (!isControlled) {
          setInternalValue(newValue);
        }
        onChange?.(newValue);
      },
      [isControlled, currentValue, onChange]
    );
    const registerCheckbox = useCallback(
      (checkboxValue, checkboxRef) => {
        checkboxRegistry.current.set(checkboxValue, checkboxRef);
        setRegistryVersion((v) => v + 1);
      },
      []
    );
    const unregisterCheckbox = useCallback((checkboxValue) => {
      checkboxRegistry.current.delete(checkboxValue);
      setRegistryVersion((v) => v + 1);
    }, []);
    const getCheckboxValues = useCallback(() => {
      return [...checkboxRegistry.current.keys()];
    }, []);
    const getCheckboxRef = useCallback(
      (checkboxValue) => {
        return checkboxRegistry.current.get(checkboxValue);
      },
      []
    );
    const getEnabledCheckboxValues = useCallback(() => {
      return getCheckboxValues().filter((v) => {
        const checkboxRef = checkboxRegistry.current.get(v);
        return checkboxRef?.current && !checkboxRef.current.disabled;
      });
    }, [getCheckboxValues]);
    const focusCheckbox = useCallback((checkboxValue) => {
      const checkboxRef = checkboxRegistry.current.get(checkboxValue);
      checkboxRef?.current?.focus();
    }, []);
    const navigationItems = useMemo(() => {
      const enabledValues = getEnabledCheckboxValues();
      return enabledValues.map((checkboxValue) => ({
        id: checkboxValue,
        element: checkboxRegistry.current.get(checkboxValue)?.current ?? null
      }));
    }, [getEnabledCheckboxValues, registryVersion]);
    const getCurrentFocusedIndex = useCallback(() => {
      const activeElement = document.activeElement;
      return navigationItems.findIndex((item) => item.element === activeElement);
    }, [navigationItems]);
    const handleFocusChange = useCallback(
      (item) => {
        focusCheckbox(item.id);
      },
      [focusCheckbox]
    );
    const { handleKeyDown: a11yHandleKeyDown } = useKeyboardNavigation({
      items: navigationItems,
      currentIndex: getCurrentFocusedIndex(),
      direction: orientation === "horizontal" ? "horizontal" : "vertical",
      wrap: loop,
      enableKeyboardNavigation: isKeyboardNavEnabled,
      originalOnKeyDown,
      enabledKeys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End"],
      onFocusChange: handleFocusChange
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
        registerCheckbox,
        unregisterCheckbox,
        getCheckboxValues,
        getCheckboxRef
      }),
      [
        name,
        currentValue,
        disabled,
        required,
        orientation,
        entryVariant,
        handleValueChange,
        registerCheckbox,
        unregisterCheckbox,
        getCheckboxValues,
        getCheckboxRef
      ]
    );
    const containerClasses = classNames(
      styles.checkboxGroup,
      {
        [styles.checkboxGroupVertical]: orientation === "vertical",
        [styles.checkboxGroupHorizontal]: orientation === "horizontal"
      },
      className
    );
    const defaultTestId = generateTestId({ orientation, disabled });
    const finalTestId = dataTestId ?? defaultTestId;
    return /* @__PURE__ */ jsx(CheckboxGroupContext.Provider, { value: contextValue, children: /* @__PURE__ */ jsx(
      "div",
      {
        ref,
        role: "group",
        tabIndex: -1,
        "aria-label": ariaLabel,
        "aria-labelledby": ariaLabelledBy,
        "data-testid": finalTestId,
        className: containerClasses,
        onKeyDown: disabled ? void 0 : handleKeyDown,
        "data-disabled": disabled ? "true" : "false",
        "aria-disabled": disabled ? "true" : "false",
        ...props,
        children
      }
    ) });
  }
);
CheckboxGroup.displayName = "CheckboxGroup";

export { CheckboxGroup };
