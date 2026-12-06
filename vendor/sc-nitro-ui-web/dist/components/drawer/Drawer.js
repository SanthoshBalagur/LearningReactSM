import { jsx, jsxs } from 'react/jsx-runtime';
import classNames from 'classnames';
import { useRef, useState, useMemo, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import y from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/arrows/CaretDown.mjs';
import f from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/system-devices/CheckCircle.mjs';
import y$1 from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/TrustPoint.mjs';
import { useKeyboardNavigation } from '../../utils/a11y/useKeyboardNavigation.js';
import { useOverlayEffect } from '../../utils/overlay-effects/OverlayEffectsContext.js';
import { pushOverlay, lockOverlayScroll, attachScrollChainGuards, popOverlay, unlockOverlayScroll, detachScrollChainGuards } from '../../utils/scroll-locker/scroll-locker.js';
import { CurvedButton } from '../button/curved-button/CurvedButton.js';
import styles from './Drawer.module.scss.js';

const Drawer = ({
  show,
  title,
  items = [],
  height = "90%",
  customRightBtn,
  customHeader,
  customContent,
  customFooter,
  customFooterHeight = 0,
  overlayClassName,
  drawerClassName,
  confirmBtnLabel,
  footerButtonAriaProps,
  upperCase,
  initialSelectedIndex,
  showSelectedEffect = false,
  autoHeight = false,
  appendToRoot = false,
  closeOnOverlayClick = false,
  prefixClassName = "",
  showLeftClose = true,
  enableKeyboardNavigation,
  onKeyDown: originalOnKeyDown,
  onItemClick,
  onConfirm,
  onClose
}) => {
  const isKeyboardNavEnabled = enableKeyboardNavigation ?? false;
  useOverlayEffect(show);
  const el = useRef(document.createElement("div"));
  const drawerRef = useRef(null);
  const drawerOverlayRef = useRef(null);
  const closeButtonRef = useRef(null);
  const confirmButtonRef = useRef(null);
  const itemRefs = useRef([]);
  const [selectedIndex, setSelectedIndex] = useState(initialSelectedIndex ?? 0);
  const [showDrawer, setShowDrawer] = useState(show);
  const normalizedFooterHeight = useMemo(() => {
    if (typeof customFooterHeight === "number" || typeof customFooterHeight === "string" && /^\d+$/.test(customFooterHeight)) {
      return `${customFooterHeight}px`;
    }
    return customFooterHeight;
  }, [customFooterHeight]);
  useEffect(() => {
    if (items) {
      itemRefs.current = itemRefs.current.slice(0, items.length);
    }
  }, [items]);
  const createNavigationItems = useCallback(() => {
    const navigationItems2 = [];
    if (showLeftClose && closeButtonRef.current) {
      navigationItems2.push({
        id: "drawer-close-button",
        element: closeButtonRef.current
      });
    }
    if (items && items.length > 0) {
      items.forEach((_, index) => {
        if (itemRefs.current[index]) {
          navigationItems2.push({
            id: `drawer-item-${index}`,
            element: itemRefs.current[index]
          });
        }
      });
    }
    if (confirmBtnLabel && confirmButtonRef.current) {
      navigationItems2.push({
        id: "drawer-confirm-button",
        element: confirmButtonRef.current
      });
    }
    return navigationItems2;
  }, [showLeftClose, items, confirmBtnLabel]);
  const navigationItems = createNavigationItems();
  const handleClose = useCallback(() => {
    onClose?.();
  }, [onClose]);
  const handleConfirm = useCallback(() => {
    onConfirm?.(selectedIndex);
  }, [onConfirm, selectedIndex]);
  const handleConfirmClick = useCallback(
    (event) => {
      event.preventDefault();
      event.stopPropagation();
      handleConfirm();
    },
    [handleConfirm]
  );
  const handleItemClick = useCallback(
    (index) => {
      setSelectedIndex(index);
      onItemClick?.(index);
    },
    [onItemClick]
  );
  const handleItemActivation = useCallback(
    (item) => {
      if (!item?.id) {
        console.warn("Drawer onActivate: item or item.id is undefined");
        return;
      }
      if (item.id === "drawer-close-button") {
        handleClose();
      } else if (item.id.startsWith("drawer-item-")) {
        const itemIndex = Number.parseInt(item.id.replace("drawer-item-", ""), 10);
        if (!Number.isNaN(itemIndex)) {
          handleItemClick(itemIndex);
        }
      } else if (item.id === "drawer-confirm-button") {
        handleConfirm();
      }
    },
    [handleClose, handleItemClick, handleConfirm]
  );
  const { handleKeyDown: elementKeyDown } = useKeyboardNavigation({
    items: navigationItems,
    currentIndex: 0,
    enableKeyboardNavigation: isKeyboardNavEnabled,
    direction: "vertical",
    wrap: true,
    // Handle activation events (Enter/Space) and custom ESC key
    onActivate: handleItemActivation,
    customKeys: {
      Escape: () => {
        if (onClose) {
          onClose();
        }
      }
    },
    enabledKeys: ["Enter", " ", "Escape"]
  });
  const drawerKeyDownHandler = useCallback(
    (e) => {
      if (originalOnKeyDown) {
        originalOnKeyDown(e);
      }
      if (e.key === "Enter" || e.key === " ") {
        e.stopPropagation();
      }
    },
    [originalOnKeyDown]
  );
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && closeOnOverlayClick) {
      handleClose();
    }
  };
  const renderHeader = () => {
    if (!customHeader && !title) return null;
    if (customHeader) return customHeader;
    if (title) {
      return /* @__PURE__ */ jsxs(
        "div",
        {
          className: classNames(
            styles.drawerTitleWrapper,
            autoHeight && styles.drawerTitleWrapperSticky
          ),
          children: [
            showLeftClose && /* @__PURE__ */ jsx(
              "div",
              {
                ref: closeButtonRef,
                className: styles.closeIcon,
                onClick: handleClose,
                onKeyDown: elementKeyDown,
                role: "button",
                tabIndex: 0,
                "aria-label": "Close drawer",
                children: /* @__PURE__ */ jsx(y, {})
              }
            ),
            /* @__PURE__ */ jsx("div", { children: title }),
            customRightBtn ? /* @__PURE__ */ jsx("div", { className: styles.rightIcon, children: customRightBtn }) : null
          ]
        }
      );
    }
  };
  const renderContent = () => {
    if (!customContent && (!items || items.length === 0)) return null;
    if (customContent) {
      return /* @__PURE__ */ jsx(
        "div",
        {
          className: classNames(
            styles.drawerCustomContentWrapper,
            customFooter ? styles.hasCustomFooter : ""
          ),
          children: customContent
        }
      );
    }
    if (items && items.length > 0) {
      let contentWrapperClass = "";
      if (customFooter) {
        contentWrapperClass = styles.drawerContentWrapperWithCustomFooter;
      } else if (confirmBtnLabel) {
        contentWrapperClass = styles.drawerContentWrapperWithFooter;
      }
      return /* @__PURE__ */ jsx("div", { className: classNames(styles.drawerContentWrapper, contentWrapperClass), children: items.map((item, index) => {
        let displayItem = item;
        if (upperCase && typeof item === "string") {
          displayItem = item.toUpperCase();
        }
        return /* @__PURE__ */ jsxs(
          "div",
          {
            ref: (el2) => itemRefs.current[index] = el2,
            className: styles.drawerItem,
            role: "button",
            tabIndex: 0,
            onClick: () => handleItemClick?.(index),
            onKeyDown: elementKeyDown,
            "aria-pressed": showSelectedEffect ? selectedIndex === index : void 0,
            "aria-label": typeof item === "string" ? `Select ${item}` : `Select option ${index + 1}`,
            children: [
              showSelectedEffect && /* @__PURE__ */ jsx(
                f,
                {
                  className: styles.selectedIcon,
                  color: selectedIndex === index ? "green" : "grey"
                }
              ),
              displayItem
            ]
          },
          typeof item === "string" ? item : `drawer_content_item_${index}`
        );
      }) });
    }
  };
  const renderFooter = () => {
    if (!customFooter && !confirmBtnLabel) return null;
    if (customFooter) return customFooter;
    if (confirmBtnLabel) {
      return /* @__PURE__ */ jsx("div", { className: styles.drawerFooter, children: /* @__PURE__ */ jsx(
        CurvedButton,
        {
          ...footerButtonAriaProps,
          ref: confirmButtonRef,
          leftIcon: /* @__PURE__ */ jsx(y$1, {}),
          iconColor: "white",
          variant: "overlayPrimary",
          type: "button",
          onClick: handleConfirmClick,
          onKeyDown: elementKeyDown,
          children: confirmBtnLabel
        }
      ) });
    }
  };
  const drawer = (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    /* @__PURE__ */ jsx(
      "div",
      {
        ref: drawerOverlayRef,
        style: { "--custom-footer-height": normalizedFooterHeight },
        className: classNames(styles.drawerOverlay, overlayClassName ? `${overlayClassName}` : ""),
        onClick: handleOverlayClick,
        onKeyDown: (e) => {
          drawerKeyDownHandler(e);
          elementKeyDown(e);
        },
        children: /* @__PURE__ */ jsxs(
          "div",
          {
            "data-testid": "drawer-wrapper",
            ref: drawerRef,
            style: {
              height: autoHeight ? "auto" : height
            },
            className: classNames(
              styles.drawerWrapper,
              autoHeight ? styles.autoHeight : "",
              drawerClassName ? `${drawerClassName}` : ""
            ),
            role: "dialog",
            "aria-modal": "true",
            "aria-label": title ?? "Drawer",
            tabIndex: -1,
            children: [
              renderHeader(),
              renderContent(),
              renderFooter()
            ]
          }
        )
      }
    )
  );
  useEffect(() => {
    if (appendToRoot) {
      el.current.className = prefixClassName;
      const root = document.querySelector("#root");
      const target = root?.hasChildNodes() ? root?.childNodes[0] : document.body;
      target?.append(el.current);
      return () => {
        el.current.remove();
      };
    }
  }, [appendToRoot]);
  useEffect(() => {
    let timeoutId;
    if (show) {
      setShowDrawer(true);
      timeoutId = setTimeout(() => {
        drawerOverlayRef?.current?.classList.add(styles.showOverlay);
        drawerRef?.current?.classList.add(styles.show);
      }, 50);
    } else {
      drawerOverlayRef?.current?.classList.remove(styles.showOverlay);
      drawerRef?.current?.classList.remove(styles.show);
      timeoutId = setTimeout(() => {
        setShowDrawer(false);
      }, 200);
    }
    return () => {
      clearTimeout(timeoutId);
    };
  }, [show, initialSelectedIndex]);
  useEffect(() => {
    if (!showDrawer) return void 0;
    let lockedOverlayEl = null;
    let didAttachGuards = false;
    const overlayLockFrame = requestAnimationFrame(() => {
      const overlayNow = drawerOverlayRef.current;
      if (!overlayNow) return;
      lockedOverlayEl = overlayNow;
      pushOverlay(overlayNow);
      lockOverlayScroll(overlayNow);
      attachScrollChainGuards();
      didAttachGuards = true;
      overlayNow.getBoundingClientRect();
    });
    return () => {
      cancelAnimationFrame(overlayLockFrame);
      const overlayElCleanup = lockedOverlayEl;
      if (overlayElCleanup) {
        popOverlay(overlayElCleanup);
        unlockOverlayScroll(overlayElCleanup);
      }
      if (didAttachGuards) detachScrollChainGuards();
    };
  }, [showDrawer]);
  useEffect(() => {
    if (showDrawer && drawerRef.current && isKeyboardNavEnabled) {
      drawerRef.current.focus({ preventScroll: true });
    }
  }, [showDrawer, isKeyboardNavEnabled]);
  useEffect(() => {
    if (show) {
      setSelectedIndex(initialSelectedIndex ?? 0);
    }
  }, [show, initialSelectedIndex]);
  if (!showDrawer) return null;
  return appendToRoot ? createPortal(drawer, el.current) : drawer;
};
Drawer.displayName = "Drawer";

export { Drawer };
