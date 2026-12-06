import { jsx } from 'react/jsx-runtime';
import classNames from 'classnames';
import { forwardRef } from 'react';
import Lottie from 'react-lottie-player/dist/LottiePlayerLight.js';
import SpinDark from '../../assets/lottie/Spin_Dark.json.js';
import SpinLight from '../../assets/lottie/Spin_Light.json.js';
import { SPINNER_DEFAULTS } from './Spinner.defaults.js';
import styles from './Spinner.module.scss.js';

const ANIMATION_MAP = {
  lightPrimary: SpinLight,
  lightSecondary: SpinDark,
  lightScroll: SpinDark
};
const Spinner = forwardRef(
  ({ variant = SPINNER_DEFAULTS.variant, className, ariaLabel }, ref) => /* @__PURE__ */ jsx(
    "div",
    {
      ref,
      role: "status",
      "aria-label": ariaLabel ?? "Loading",
      "data-testid": "spinner-lottie",
      className: classNames(styles.spinnerWrapper, className),
      children: /* @__PURE__ */ jsx(Lottie, { loop: true, play: true, animationData: ANIMATION_MAP[variant] })
    }
  )
);
Spinner.displayName = "Spinner";

export { Spinner };
