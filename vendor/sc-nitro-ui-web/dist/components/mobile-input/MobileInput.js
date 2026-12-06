import { jsxs, jsx } from 'react/jsx-runtime';
import classNames from 'classnames';
import { forwardRef, useId, useRef, useMemo, useCallback } from 'react';
import y from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/arrows/CaretDown.mjs';
import { Select } from '../select/Select.js';
import { renderErrorMessages } from '../../utils/error-message/index.js';
import { DEFAULT_REGIONS, DEFAULT_SELECTED_REGION_ID, DEFAULT_PHONE_PLACEHOLDER } from './MobileInput.defaults.js';
import styles from './MobileInput.module.scss.js';

const MobileInput = forwardRef(function MobileInput2({
  value = "",
  onChange,
  placeholder = DEFAULT_PHONE_PLACEHOLDER,
  regions = DEFAULT_REGIONS,
  selectedRegionId = DEFAULT_SELECTED_REGION_ID,
  onRegionChange,
  regionSelectProps,
  status,
  errMessage,
  disabled = false,
  "aria-label": ariaLabel,
  "data-testid": dataTestId,
  "data-analytics-id": dataAnalyticsId,
  className,
  ...inputProps
}, ref) {
  const uniqueId = useId();
  const inputId = inputProps.id ?? `mobile-input-${uniqueId}`;
  const errorId = status === "error" && errMessage ? `${inputId}-error` : void 0;
  const selectRef = useRef(null);
  const selectedRegion = regions.find((r) => r.id === selectedRegionId) ?? regions[0] ?? { code: "", name: "" };
  const selectOptions = useMemo(
    () => regions.map((r) => ({
      id: r.id,
      label: r.code,
      subLabel: r.name,
      icon: r.flag
    })),
    [regions]
  );
  const handlePhoneChange = useCallback(
    (e) => {
      e.target.value = e.target.value.replace(/[^\d\s]/g, "");
      onChange?.(e);
    },
    [onChange]
  );
  const handleRegionSelectChange = useCallback(
    (val) => {
      const id = Array.isArray(val) ? val[0] : val;
      const region = regions.find((r) => r.id === id);
      if (region) onRegionChange?.(region);
    },
    [regions, onRegionChange]
  );
  const renderSelectedValue = useCallback((selected) => {
    const option = selected[0];
    if (!option) return null;
    return /* @__PURE__ */ jsxs("span", { className: styles.regionTriggerContent, children: [
      option.icon && /* @__PURE__ */ jsx("span", { className: styles.flagWrapper, "aria-hidden": "true", children: option.icon }),
      /* @__PURE__ */ jsx("span", { className: styles.regionCode, children: option.label })
    ] });
  }, []);
  const containerClass = classNames(styles.wrapper, className, {
    [styles.error]: status === "error"
  });
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: containerClass,
      "data-testid": dataTestId ?? "mobile-input",
      "data-analytics-id": dataAnalyticsId,
      "data-disabled": disabled ? "true" : "false",
      "aria-disabled": disabled ? "true" : "false",
      children: [
        /* @__PURE__ */ jsxs(
          "div",
          {
            className: classNames(styles.fieldRow, {
              [styles.filled]: !!value,
              [styles.error]: status === "error"
            }),
            "data-disabled": disabled ? "true" : "false",
            children: [
              /* @__PURE__ */ jsx(
                Select,
                {
                  ref: selectRef,
                  mode: "single",
                  options: selectOptions,
                  value: selectedRegionId,
                  onChange: handleRegionSelectChange,
                  renderSelectedValue,
                  dropdownIcon: /* @__PURE__ */ jsx(y, { className: styles.caretIcon, "aria-hidden": "true" }),
                  showBottomBorder: false,
                  placeholder: selectedRegion.code,
                  "aria-label": `Region code: ${selectedRegion.code} ${selectedRegion.name}`,
                  className: styles.regionSelect,
                  disabled,
                  ...regionSelectProps
                }
              ),
              /* @__PURE__ */ jsx(
                "input",
                {
                  ref,
                  id: inputId,
                  type: "tel",
                  inputMode: "numeric",
                  value,
                  placeholder,
                  disabled,
                  "aria-label": ariaLabel ?? "Mobile number",
                  "aria-invalid": status === "error" ? "true" : void 0,
                  "aria-describedby": errorId,
                  className: styles.phoneInput,
                  onChange: handlePhoneChange,
                  "data-testid": "mobile-input-phone",
                  ...inputProps
                }
              )
            ]
          }
        ),
        renderErrorMessages({ status, errMessage, errorId })
      ]
    }
  );
});
MobileInput.displayName = "MobileInput";

export { MobileInput };
