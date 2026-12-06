import { jsxs, jsx } from 'react/jsx-runtime';
import classNames from 'classnames';
import React__default, { useRef, useId, useEffect } from 'react';
import m from '../../vendor/sc-nitro-icons/dist/generated/icons/multiple-color-icons/CircularRadio.mjs';
import C from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/RadioCircularChecked.mjs';
import y from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/TrustPoint.mjs';
import w from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/TrustPointOutlined.mjs';
import styles from './Radio.module.scss.js';
import { useRadioGroup } from './RadioGroupContext.js';

const getDefaultIcon = (variant, isChecked) => {
  if (variant === "circular") {
    return isChecked ? /* @__PURE__ */ jsx(C, {}) : /* @__PURE__ */ jsx(m, {});
  }
  return isChecked ? /* @__PURE__ */ jsx(y, {}) : /* @__PURE__ */ jsx(w, {});
};
const getDefaultIconStyle = (entryVariant, isChecked) => {
  const styleObj = {};
  if (entryVariant === "boxField") {
    styleObj.color = isChecked ? "var(--nitro-form-sc-blue)" : "var(--nitro-form-grey-40)";
  } else {
    styleObj.color = isChecked ? "var(--nitro-form-sc-green)" : "var(--nitro-form-grey-40)";
  }
  return styleObj;
};
const renderRadioIcon = (isChecked, icon, iconChecked, variant) => {
  const customIcon = isChecked ? iconChecked : icon;
  if (React__default.isValidElement(customIcon)) {
    return React__default.cloneElement(customIcon, {
      className: styles.radioIcon
    });
  }
  const DefaultIcon = getDefaultIcon(variant, isChecked);
  return React__default.cloneElement(DefaultIcon, {
    className: styles.radioIcon
  });
};
const generateTestId = (props) => {
  const parts = [];
  if (props.variant && props.variant !== "default") parts.push(`variant-${props.variant}`);
  if (props.checked) parts.push("checked");
  if (props.disabled) parts.push("disabled");
  return parts.length > 0 ? `radio-${parts.join("__")}` : "radio-default";
};
const getTabIndex = (isInGroup, isChecked, value, groupContext) => {
  if (!isInGroup) {
    return 0;
  }
  const hasSelectedValue = groupContext.value !== void 0;
  if (hasSelectedValue) {
    return isChecked ? 0 : -1;
  }
  const allValues = groupContext.getRadioValues();
  const firstEnabledValue = allValues.find((v) => {
    const radioRef = groupContext.getRadioRef(v);
    return radioRef?.current && !radioRef.current.disabled;
  });
  return value === firstEnabledValue ? 0 : -1;
};
const Radio = React__default.forwardRef(
  ({
    value,
    checked: checkedProp,
    defaultChecked,
    onChange,
    variant = "circular",
    icon,
    iconChecked,
    disabled: disabledProp = false,
    required: requiredProp = false,
    name: nameProp,
    "aria-label": ariaLabel,
    "data-testid": dataTestId,
    children,
    className,
    status: _status,
    errMessage: _errMessage,
    entryVariant: boxVariantProp = "normal",
    ...props
  }, forwardedRef) => {
    const groupContext = useRadioGroup();
    const internalRef = useRef(null);
    const ref = forwardedRef || internalRef;
    const generatedId = useId();
    const inputId = props.id ?? `radio-${generatedId}`;
    const isInGroup = groupContext !== null;
    const name = isInGroup ? groupContext.name : nameProp;
    const disabled = isInGroup ? groupContext.disabled || disabledProp : disabledProp;
    const required = isInGroup ? groupContext.required || requiredProp : requiredProp;
    const entryVariant = isInGroup ? groupContext.entryVariant ?? boxVariantProp : boxVariantProp;
    let isChecked;
    if (isInGroup) {
      isChecked = groupContext.value === value;
    } else {
      isChecked = checkedProp ?? void 0;
    }
    useEffect(() => {
      if (isInGroup && value && ref) {
        groupContext.registerRadio(value, ref);
        return () => {
          groupContext.unregisterRadio(value);
        };
      }
    }, [isInGroup, value, ref, groupContext]);
    const handleChange = (event) => {
      if (disabled) return;
      if (isInGroup && value) {
        groupContext.onValueChange(value);
      } else if (onChange) {
        onChange(event);
      }
    };
    const containerClasses = classNames(
      styles.radio,
      {
        [styles.radioChecked]: isChecked,
        [styles.boxField]: entryVariant === "boxField",
        [styles.boxFieldChecked]: entryVariant === "boxField" && isChecked
      },
      className
    );
    const defaultTestId = generateTestId({
      checked: isChecked,
      disabled,
      variant
    });
    const finalTestId = dataTestId ?? defaultTestId;
    const tabIndex = getTabIndex(isInGroup, isChecked, value, groupContext);
    return /* @__PURE__ */ jsxs(
      "label",
      {
        className: containerClasses,
        "data-testid": finalTestId,
        "data-disabled": disabled ? "true" : "false",
        "aria-disabled": disabled ? "true" : "false",
        children: [
          /* @__PURE__ */ jsx(
            "input",
            {
              ref,
              type: "radio",
              id: inputId,
              name,
              value,
              checked: isChecked,
              defaultChecked: isInGroup ? void 0 : defaultChecked,
              disabled,
              required,
              "aria-label": ariaLabel,
              tabIndex,
              className: styles.radioInput,
              onChange: handleChange,
              ...props
            }
          ),
          /* @__PURE__ */ jsx(
            "span",
            {
              className: styles.radioIndicator,
              "aria-hidden": "false",
              style: getDefaultIconStyle(entryVariant, !!isChecked),
              children: renderRadioIcon(!!isChecked, icon, iconChecked, variant)
            }
          ),
          children && /* @__PURE__ */ jsx("span", { className: styles.radioLabel, children })
        ]
      }
    );
  }
);
Radio.displayName = "Radio";

export { Radio };
