import { jsx, jsxs, Fragment } from 'react/jsx-runtime';
import classNames from 'classnames';
import { useCallback, useMemo } from 'react';
import L from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/arrows/CaretLeft.mjs';
import d from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/SCLogoLight.mjs';
import { Label } from '../../components/label/Label.js';
import { useIsDesktop } from '../../utils/responsive/useIsDesktop.js';
import styles from './FormLayout.module.scss.js';

const DefaultLeadingIcon = () => /* @__PURE__ */ jsx(L, { width: 24, height: 24, color: "white" });
const DefaultTrailingIcon = () => /* @__PURE__ */ jsxs("div", { className: styles.dotsIcon, children: [
  /* @__PURE__ */ jsx("div", { className: styles.dot }),
  /* @__PURE__ */ jsx("div", { className: styles.dot }),
  /* @__PURE__ */ jsx("div", { className: styles.dot })
] });
const FormLayoutHeader = ({ header, headerClass }) => {
  const isDesktop = useIsDesktop();
  const handleLeadingClick = useCallback(() => {
    if (header.leadingAction) {
      header.leadingAction();
    } else {
      if (window.history.length > 1) {
        window.history.back();
      }
    }
  }, [header]);
  const createButtonProps = useCallback(
    (action) => ({
      onClick: action,
      onKeyDown: (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          action?.();
        }
      },
      role: "button",
      tabIndex: 0
    }),
    []
  );
  const renderLeadingButton = useMemo(() => {
    if (!header.enableLeadingButton && !header.enableTrailingButton) return null;
    return header.enableLeadingButton ? /* @__PURE__ */ jsx(
      "div",
      {
        className: classNames({ [styles.backButton]: !header.leadingIcon }),
        "aria-label": header.label ? `Back: ${header.label}` : "Back",
        ...createButtonProps(handleLeadingClick),
        children: header.leadingIcon ?? /* @__PURE__ */ jsx(DefaultLeadingIcon, {})
      }
    ) : /* @__PURE__ */ jsx("div", { className: styles.invisiblePlaceholder, "aria-hidden": "true" });
  }, [
    header.enableLeadingButton,
    header.enableTrailingButton,
    header.leadingIcon,
    header.label,
    createButtonProps,
    handleLeadingClick
  ]);
  const renderCustomContent = () => {
    if (!header.customContent) return null;
    const content = typeof header.customContent === "string" ? /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(Label, { variant: "formTitle", color: "sc-white-main", children: header.customContent }) }) : header.customContent;
    return /* @__PURE__ */ jsx("div", { className: styles.customContent, children: content });
  };
  const renderMobileHeader = () => {
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs("div", { className: styles.mobileHeaderRow, children: [
        renderLeadingButton,
        header.enableTrailingButton && /* @__PURE__ */ jsx(
          "div",
          {
            className: styles.menuButton,
            "aria-label": header.label ? `Menu: ${header.label}` : "Menu",
            ...createButtonProps(header.trailingAction),
            children: header.trailingIcon ?? /* @__PURE__ */ jsx(DefaultTrailingIcon, {})
          }
        ),
        header?.title && /* @__PURE__ */ jsx("span", { className: classNames(styles.mobileHeaderRow__title, header.titleClassName), children: header.title })
      ] }),
      renderCustomContent()
    ] });
  };
  const renderDesktopHeader = () => {
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      (header.sideBarTitle ?? header.title) && /* @__PURE__ */ jsx(Label, { className: styles.sideBarTitle, variant: "formTitle", color: "sc-grey-white", children: header.sideBarTitle ?? header.title }),
      renderCustomContent(),
      header.customSidebarContent && /* @__PURE__ */ jsx("div", { className: styles.customSidebarContent, children: header.customSidebarContent }),
      header.showLogo && (header.customLogo ? /* @__PURE__ */ jsx("div", { className: styles.customLogoWrapper, children: header.customLogo }) : /* @__PURE__ */ jsx(d, { className: styles.scLogoImage }))
    ] });
  };
  return /* @__PURE__ */ jsx("header", { className: headerClass, children: isDesktop ? renderDesktopHeader() : renderMobileHeader() });
};

export { FormLayoutHeader };
