import { jsx, jsxs, Fragment } from 'react/jsx-runtime';
import classNames from 'classnames';
import { BubbleCornerCard } from '../../components/card/bubble-corner-card/BubbleCornerCard.js';
import { FooterButtons } from './FooterButtons.js';
import { FormLayoutHeader } from './FormLayoutHeader.js';
import { ProgressBar } from './progress-bar/ProgressBar.js';
import { useIsDesktop } from '../../utils/responsive/useIsDesktop.js';
import styles from './FormLayout.module.scss.js';

const FOOTER_DESIGN_PRESETS = {
  curved: {
    content: { hideCornerBubble: true },
    footer: {
      hideCornerBubble: false,
      variant: "cornerCard",
      cornerCardTheme: "dark"
    }
  },
  pill: {
    content: { hideCornerBubble: true },
    footer: { variant: "clean" }
  }
};
const FormLayout = ({
  children,
  header: headerProp,
  content: contentProp,
  footer: footerProp,
  className,
  footerDesignStyle = "pill",
  customHeader,
  isResultPage = false
}) => {
  const preset = FOOTER_DESIGN_PRESETS[footerDesignStyle];
  const header = {
    customContent: null,
    label: null,
    className: null,
    showLogo: true,
    title: null,
    leadingIcon: null,
    trailingIcon: null,
    leadingAction: void 0,
    trailingAction: void 0,
    enableLeadingButton: true,
    enableTrailingButton: false,
    customLogo: null,
    customSidebarContent: null,
    ...headerProp
  };
  const contentDefaults = {
    className: null,
    progressPercent: 0
  };
  const content = {
    ...contentDefaults,
    ...preset.content,
    ...contentProp
  };
  const footerDefaults = {
    ctas: void 0,
    customContent: null,
    showTopBorder: false,
    isLoading: false
  };
  const footer = {
    ...footerDefaults,
    ...preset.footer,
    ...footerProp
  };
  const containerClass = classNames(styles.container, className);
  const isDesktop = useIsDesktop();
  const headerClass = classNames(
    styles.header,
    { [styles.headerWithProgress]: (content.progressPercent ?? 0) > 0 && !isDesktop },
    header.className
  );
  const isSingleCta = footer.ctas?.length === 1;
  const footerButtonsContainerClass = classNames(
    styles.footerButtonsMobileContainer,
    styles.footerMobileContainerV1,
    // When there is only one button, set the padding-top to 24px.
    {
      [styles.biggerPaddingTop]: isSingleCta,
      [styles.footerBottomSafeArea]: !!footer.enableBottomSafeArea
    }
  );
  const hideFooter = !footer.ctas && !footer.customContent;
  return /* @__PURE__ */ jsx("div", { className: containerClass, children: /* @__PURE__ */ jsxs(
    "div",
    {
      className: classNames(styles.innerContainer, {
        [styles.innerContainerPaddingBottom]: footer && (footer.customContent ?? (footer.ctas?.length ?? 0) > 0),
        [styles.innerContainerResultPage]: isResultPage
      }),
      children: [
        customHeader ?? (header && /* @__PURE__ */ jsx(FormLayoutHeader, { header, headerClass })),
        /* @__PURE__ */ jsxs("section", { className: classNames(styles.content, content.className), children: [
          /* @__PURE__ */ jsx(
            BubbleCornerCard,
            {
              scrollable: true,
              hideCornerBubble: content.hideCornerBubble,
              growContent: true,
              children: /* @__PURE__ */ jsx(
                "div",
                {
                  className: styles.contentContainer,
                  style: { "--content-gap": `${content.contentGap ?? 50}px` },
                  tabIndex: 0,
                  children
                }
              )
            }
          ),
          !hideFooter && /* @__PURE__ */ jsxs("div", { className: styles.footerMobileWrapper, children: [
            footer.variant === "cornerCard" && /* @__PURE__ */ jsx(
              BubbleCornerCard,
              {
                variant: footer.cornerCardTheme,
                hideCornerBubble: footer.hideCornerBubble,
                className: styles.biggerTopLeftRadius,
                children: /* @__PURE__ */ jsxs("div", { className: footerButtonsContainerClass, children: [
                  footer.ctas && /* @__PURE__ */ jsx(
                    FooterButtons,
                    {
                      ctas: footer.ctas,
                      cornerCardTheme: footer.cornerCardTheme,
                      variant: footer.variant,
                      isLoading: footer.isLoading
                    }
                  ),
                  footer.customContent && /* @__PURE__ */ jsx(Fragment, { children: footer.customContent })
                ] })
              }
            ),
            footer.variant === "clean" && /* @__PURE__ */ jsxs(
              "div",
              {
                className: classNames(
                  styles.footerButtonsMobileContainer,
                  styles.footerMobileContainerV2,
                  {
                    [styles.footerMobileContainerV2SingleButton]: isSingleCta,
                    [styles.footerBottomSafeArea]: !!footer.enableBottomSafeArea
                  }
                ),
                children: [
                  footer.ctas && /* @__PURE__ */ jsx(
                    FooterButtons,
                    {
                      ctas: footer.ctas,
                      cornerCardTheme: footer.cornerCardTheme,
                      variant: footer.variant,
                      isLoading: footer.isLoading,
                      isSingleCta
                    }
                  ),
                  footer.customContent && /* @__PURE__ */ jsx(Fragment, { children: footer.customContent })
                ]
              }
            )
          ] }),
          !hideFooter && /* @__PURE__ */ jsx("div", { className: styles.footerDesktopWrapper, children: /* @__PURE__ */ jsxs("div", { className: styles.footerDesktopContainer, children: [
            footer.ctas && /* @__PURE__ */ jsx(
              FooterButtons,
              {
                ctas: footer.ctas,
                variant: footer.variant,
                isLoading: footer.isLoading
              }
            ),
            footer.customContent && /* @__PURE__ */ jsx(Fragment, { children: footer.customContent })
          ] }) }),
          (content.progressPercent ?? 0) > 0 && isDesktop ? /* @__PURE__ */ jsxs("div", { className: styles.progressBarDesktop, children: [
            /* @__PURE__ */ jsx(ProgressBar, { percent: content.progressPercent ?? 0, isDesktop: true }),
            /* @__PURE__ */ jsx("div", { className: styles.progressMask })
          ] }) : /* @__PURE__ */ jsx("div", { className: styles.progressBarWrapper, children: /* @__PURE__ */ jsx(ProgressBar, { percent: content.progressPercent ?? 0 }) })
        ] })
      ]
    }
  ) });
};

export { FormLayout };
