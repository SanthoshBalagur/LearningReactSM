import { jsxs, jsx } from 'react/jsx-runtime';
import classNames from 'classnames';
import React__default, { useState, useMemo } from 'react';
import styles from './SingleSlider.module.scss.js';

const generateTestId = (props) => {
  const testIdParts = [];
  if (props.thumbColor) testIdParts.push(`thumb-${props.thumbColor}`);
  if (props.trackColor) testIdParts.push(`track-${props.trackColor}`);
  if (props.stepValue && props.stepValue !== 1) {
    testIdParts.push(`step-${props.stepValue}`);
  }
  if (props.minValue !== void 0 && props.maxValue !== void 0) {
    testIdParts.push(`range-${props.minValue}-${props.maxValue}`);
  }
  return testIdParts.length > 0 ? `single-slider-${testIdParts.join("__")}` : "single-slider-default";
};
const SingleSlider = React__default.forwardRef(
  ({
    thumbColor = "sc-green-main",
    trackColor = "sc-green-main",
    maxValue = 100,
    minValue = 0,
    defaultValue = 0,
    stepValue = 1,
    enableTrackBackground = false,
    showNumber = false,
    showStepsPoint = false,
    onChange,
    "aria-label": ariaLabel = "Single Slider",
    "data-testid": dataTestId,
    input = false,
    inputValue = 0,
    onInputChange,
    className,
    status: _status,
    errMessage: _errMessage,
    disabled,
    ...props
  }, ref) => {
    const [value, setValue] = useState(defaultValue);
    const defaultTestId = generateTestId({
      thumbColor,
      trackColor,
      minValue,
      maxValue,
      stepValue});
    const finalTestId = dataTestId ?? defaultTestId;
    const handleChange = (e) => {
      const newValue = Number(e.target.value);
      if (input) {
        onInputChange?.(newValue);
      } else {
        setValue(newValue);
        onChange?.(e);
      }
    };
    const getSliderStepsProcess = (min, max, step) => {
      const steps = [];
      try {
        for (let v2 = min; v2 <= max; v2 += step) {
          const percent = (v2 - min) / (max - min) * 100;
          steps.push(Number(percent.toFixed(3)));
        }
      } catch (error) {
        console.error(error);
      }
      return steps;
    };
    const thumbStyle = { "--thumb-border-color": `var(--${thumbColor})` };
    const v = input ? inputValue : value;
    const percentTop = minValue > v ? 0 : v - minValue;
    const processedRatio = `${percentTop / (maxValue - minValue) * 100}%`;
    let leftColor = `var(--${trackColor})`;
    if (disabled && enableTrackBackground) {
      leftColor = `var(--nitro-form-color-track-bg-disabled)`;
    }
    const trackStyle = enableTrackBackground ? {
      background: `linear-gradient(to right, ${leftColor} ${processedRatio}, var(--sc-blue-light4) ${processedRatio})`
    } : {};
    const sliderClasses = classNames(styles.singleSlider, className);
    const stepPoints = useMemo(() => {
      if (!showStepsPoint) return [];
      return getSliderStepsProcess(minValue, maxValue, stepValue);
    }, [minValue, maxValue, stepValue, showStepsPoint]);
    return /* @__PURE__ */ jsxs(
      "div",
      {
        className: styles.singleSliderContainer,
        "data-testid": finalTestId,
        "data-disabled": disabled ? "true" : "false",
        "aria-disabled": disabled ? "true" : "false",
        children: [
          /* @__PURE__ */ jsxs("div", { className: styles.singleSliderContainerMain, children: [
            /* @__PURE__ */ jsx(
              "input",
              {
                ref,
                type: "range",
                min: minValue,
                max: maxValue,
                value: v,
                step: stepValue,
                onChange: handleChange,
                className: sliderClasses,
                disabled,
                style: { ...trackStyle, ...thumbStyle },
                "data-testid": `${finalTestId}__input`,
                "aria-label": ariaLabel,
                "aria-valuemin": minValue,
                "aria-valuemax": maxValue,
                "aria-valuenow": v,
                "aria-valuetext": props["aria-valuetext"] ?? `slider value is ${v}`,
                ...props
              }
            ),
            /* @__PURE__ */ jsx("div", { className: styles.singleSliderContainerMainBg, children: stepPoints.map((point, index) => /* @__PURE__ */ jsx(
              "div",
              {
                className: styles.singleSliderStepPoints,
                style: { left: `${point}%` }
              },
              index
            )) })
          ] }),
          enableTrackBackground && /* @__PURE__ */ jsx("div", { className: styles.sliderValueDisplay, "data-testid": `${finalTestId}__value`, children: showNumber && value })
        ]
      }
    );
  }
);
SingleSlider.displayName = "SingleSlider";

export { SingleSlider };
