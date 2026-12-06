import { jsx, Fragment } from 'react/jsx-runtime';
import classNames from 'classnames';
import { useMemo } from 'react';
import g from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/TrustPointNoPadding.mjs';
import { Button } from '../../components/button/Button.js';
import { PillButton } from '../../components/button/pill-button/PillButton.js';
import { CurvedButton } from '../../components/button/curved-button/CurvedButton.js';
import { useIsDesktop } from '../../utils/responsive/useIsDesktop.js';
import styles from './FormLayout.module.scss.js';

const getButtonVariant = (isPrimary, theme) => {
  if (isPrimary) {
    return theme === "dark" ? "darkPrimary" : "lightPrimary";
  }
  return theme === "dark" ? "darkSecondary" : "lightSecondary";
};
const getDefaultCtaProps = (index, total, footerVariant, theme) => {
  const isPrimary = index === total - 1;
  if (footerVariant === "cornerCard") {
    const variant = getButtonVariant(isPrimary, theme);
    return {
      variant,
      size: "large",
      layout: "start",
      leftIcon: /* @__PURE__ */ jsx(g, { width: 19, height: 14 })
    };
  }
  return {
    variant: isPrimary ? "lightPrimary" : "lightSecondary",
    size: "medium",
    layout: isPrimary ? "center" : "start",
    leftIcon: void 0
  };
};
const getCtaKey = (cta, index) => {
  return typeof cta.label === "string" ? `cta-${cta.label}-${index}` : `cta-${index}`;
};
const FooterButtons = ({
  ctas,
  variant: footerVariant,
  cornerCardTheme,
  isLoading,
  isSingleCta
}) => {
  const isDesktop = useIsDesktop();
  const theme = useMemo(() => {
    if (footerVariant === "cornerCard") {
      return isDesktop || cornerCardTheme === "light" ? "light" : "dark";
    }
    return "light";
  }, [footerVariant, isDesktop, cornerCardTheme]);
  if (!ctas || ctas.length === 0) {
    return null;
  }
  return /* @__PURE__ */ jsx(Fragment, { children: ctas?.map((cta, index) => {
    const defaults = getDefaultCtaProps(index, ctas.length, footerVariant, theme);
    const finalVariant = cta.variant ?? defaults.variant;
    const finalSize = cta.size ?? defaults.size;
    const finalLeftIcon = cta.leftIcon ?? defaults.leftIcon;
    const key = getCtaKey(cta, index);
    if (footerVariant === "cornerCard") {
      const cornerfinalLeftIcon = cta.hideIcon ? void 0 : finalLeftIcon;
      return /* @__PURE__ */ jsx(
        CurvedButton,
        {
          size: finalSize,
          variant: finalVariant,
          className: classNames(styles.cornerCardFooterButton, cta.className),
          isDisabled: cta.isDisabled,
          onClick: cta.onClick,
          isLoading,
          leftIcon: cornerfinalLeftIcon,
          style: cta.customStyle,
          useStyleColor: true,
          children: cta.label
        },
        key
      );
    }
    const isPrimary = index === ctas.length - 1;
    const buttonClass = classNames(
      styles.cleanFooterButton,
      {
        [styles.singleCtaCleanFooterButton]: isSingleCta,
        [styles.paddingZeroLeft]: !isPrimary
      },
      cta.className
    );
    return isPrimary ? /* @__PURE__ */ jsx(
      PillButton,
      {
        size: finalSize,
        variant: "lightPrimary",
        className: buttonClass,
        isDisabled: cta.isDisabled,
        onClick: cta.onClick,
        leftIcon: finalLeftIcon,
        style: cta.customStyle,
        isLoading,
        children: cta.label
      },
      key
    ) : /* @__PURE__ */ jsx(
      Button,
      {
        size: finalSize,
        variant: finalVariant,
        className: buttonClass,
        isDisabled: cta.isDisabled,
        onClick: cta.onClick,
        style: cta.customStyle,
        isLoading: false,
        children: cta.label
      },
      key
    );
  }) });
};

export { FooterButtons };
