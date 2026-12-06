import { jsxs, jsx } from 'react/jsx-runtime';
import classNames from 'classnames';
import styles from './PageLayout.module.scss.js';
import { VideoBackground } from './VideoBackground.js';

const PAGE_LAYOUT_VARIANT = ["none", "gradient", "image", "video"];
const DEFAULT_GRADIENT = "linear-gradient(180deg, #1A81F0 -8.81%, #020B43 16.18%)";
const createSafeAreaVars = (enableTop, enableBottom, enableLeft, enableRight, hasMinPadding, minSafePadding) => {
  const minPadding = typeof minSafePadding === "number" ? { top: minSafePadding, bottom: minSafePadding, left: minSafePadding, right: minSafePadding } : minSafePadding;
  const vars = {};
  if (hasMinPadding) {
    vars["--safe-area-top"] = enableTop ? `max(${minPadding?.top ?? 0}px, var(--sc-safe-area-inset-top, 0px))` : "0";
    vars["--safe-area-bottom"] = enableBottom ? `max(${minPadding?.bottom ?? 0}px, var(--sc-safe-area-inset-bottom, 0px))` : "0";
    vars["--safe-area-left"] = enableLeft ? `max(${minPadding?.left ?? 0}px, var(--sc-safe-area-inset-left, 0px))` : "0";
    vars["--safe-area-right"] = enableRight ? `max(${minPadding?.right ?? 0}px, var(--sc-safe-area-inset-right, 0px))` : "0";
  } else {
    vars["--safe-area-top"] = enableTop ? "var(--sc-safe-area-inset-top, 0)" : "0";
    vars["--safe-area-bottom"] = enableBottom ? "var(--sc-safe-area-inset-bottom, 0)" : "0";
    vars["--safe-area-left"] = enableLeft ? "var(--sc-safe-area-inset-left, 0)" : "0";
    vars["--safe-area-right"] = enableRight ? "var(--sc-safe-area-inset-right, 0)" : "0";
  }
  return vars;
};
const getBackgroundOptions = (variant, background, backgroundImageSrc) => {
  const hasCustomBackground = !!background;
  const showVideo = !hasCustomBackground && variant === "video";
  const showImage = !hasCustomBackground && variant === "image" && backgroundImageSrc;
  const showGradient = !hasCustomBackground && variant === "gradient";
  return { hasCustomBackground, showVideo, showImage, showGradient };
};
const buildContentClassName = (contentClassNameProp) => {
  return classNames(styles.contentArea, contentClassNameProp);
};
const PageLayout = ({
  children,
  className,
  style,
  variant = "none",
  background,
  backgroundImageSrc,
  backgroundImageStyle,
  backgroundVideoSrc,
  backgroundVideoPoster,
  enableTopSafeArea = true,
  enableBottomSafeArea = true,
  enableLeftSafeArea = false,
  enableRightSafeArea = false,
  minSafePadding,
  safeAreaTopClassName,
  safeAreaBottomClassName,
  safeAreaLeftClassName,
  safeAreaRightClassName,
  contentClassName: contentClassNameProp,
  contentStyle
}) => {
  const { hasCustomBackground, showVideo, showImage, showGradient } = getBackgroundOptions(
    variant,
    background,
    backgroundImageSrc
  );
  const containerStyle = {
    ...style,
    ...hasCustomBackground && { background },
    ...showGradient && { background: DEFAULT_GRADIENT }
  };
  const containerClassName = classNames(styles.container, className);
  const hasMinPadding = minSafePadding !== void 0;
  const safeAreaVars = createSafeAreaVars(
    enableTopSafeArea,
    enableBottomSafeArea,
    enableLeftSafeArea,
    enableRightSafeArea,
    hasMinPadding,
    minSafePadding
  );
  const contentClassName = buildContentClassName(contentClassNameProp);
  const mergedContentStyleWithPadding = {
    ...safeAreaVars,
    ...contentStyle
  };
  return /* @__PURE__ */ jsxs("div", { className: containerClassName, style: containerStyle, children: [
    /* @__PURE__ */ jsxs("div", { className: styles.backgroundLayer, children: [
      showVideo && /* @__PURE__ */ jsx(VideoBackground, { src: backgroundVideoSrc, poster: backgroundVideoPoster }),
      showImage && /* @__PURE__ */ jsx(
        "img",
        {
          src: backgroundImageSrc,
          alt: "Background",
          className: styles.image,
          style: backgroundImageStyle
        }
      )
    ] }),
    /* @__PURE__ */ jsxs("div", { className: contentClassName, style: mergedContentStyleWithPadding, children: [
      children,
      enableTopSafeArea && /* @__PURE__ */ jsx("div", { className: classNames(styles.safeAreaTop, safeAreaTopClassName) }),
      enableBottomSafeArea && /* @__PURE__ */ jsx("div", { className: classNames(styles.safeAreaBottom, safeAreaBottomClassName) }),
      enableLeftSafeArea && /* @__PURE__ */ jsx("div", { className: classNames(styles.safeAreaLeft, safeAreaLeftClassName) }),
      enableRightSafeArea && /* @__PURE__ */ jsx("div", { className: classNames(styles.safeAreaRight, safeAreaRightClassName) })
    ] })
  ] });
};

export { DEFAULT_GRADIENT, PAGE_LAYOUT_VARIANT, PageLayout };
