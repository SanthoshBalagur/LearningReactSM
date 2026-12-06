import { jsxs, jsx, Fragment } from 'react/jsx-runtime';
import classNames from 'classnames';
import DOMPurify from 'dompurify';
import React__default, { useState, useRef, useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import L from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/arrows/CaretLeft.mjs';
import y from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/TrustPoint.mjs';
import { CurvedButton } from '../button/curved-button/CurvedButton.js';
import { useKeyboardNavigation } from '../../utils/a11y/useKeyboardNavigation.js';
import { useOverlayEffect } from '../../utils/overlay-effects/OverlayEffectsContext.js';
import { pushOverlay, lockOverlayScroll, attachScrollChainGuards, popOverlay, unlockOverlayScroll, detachScrollChainGuards } from '../../utils/scroll-locker/scroll-locker.js';
import styles from './Dialog.module.scss.js';

const Dialog = ({
  isOpen,
  closeOnClickOverlay,
  showBack = false,
  icon,
  isSmallIcon,
  title,
  content,
  messageCodeText,
  overlayClassName,
  dialogClassName,
  appendToRoot = false,
  prefixClassName = "",
  dialogAriaLabel = "Dialog",
  backAriaLabel = "Go back",
  actions = [],
  // deprecated
  customFooter,
  customFullFooter,
  parseTextAsHTML = false,
  enableKeyboardNavigation,
  onKeyDown: originalOnKeyDown,
  onMessageClick = () => {
  },
  onClose = () => {
  },
  onBack = () => {
  }
}) => {
  const isKeyboardNavEnabled = enableKeyboardNavigation ?? false;
  useOverlayEffect(isOpen);
  const [showDialog, setShowDialog] = useState(isOpen);
  const el = useRef(document.createElement("div"));
  const dialogRef = useRef(null);
  const dialogOverlayRef = useRef(null);
  const titleRef = useRef(null);
  const contentRef = useRef(null);
  const messageCodeRef = useRef(null);
  const backButtonRef = useRef(null);
  const createNavigationItems = useCallback(() => {
    const items = [];
    if (showBack && backButtonRef.current) {
      items.push({ id: "dialog-back-button", element: backButtonRef.current });
    }
    if (title && titleRef.current) {
      items.push({ id: "dialog-title", element: titleRef.current });
    }
    if (content && contentRef.current) {
      items.push({ id: "dialog-content", element: contentRef.current });
    }
    if (messageCodeText && messageCodeRef.current) {
      items.push({ id: "dialog-message-code", element: messageCodeRef.current });
    }
    if (closeOnClickOverlay && dialogOverlayRef.current) {
      items.push({ id: "dialog-overlay", element: dialogOverlayRef.current });
    }
    return items;
  }, [showBack, title, content, messageCodeText, closeOnClickOverlay]);
  const navigationItems = createNavigationItems();
  const handleClose = useCallback(() => {
    if (closeOnClickOverlay && onClose) {
      onClose();
    }
  }, [closeOnClickOverlay, onClose]);
  const handleBack = useCallback(() => {
    if (onBack) {
      onBack();
    }
  }, [onBack]);
  const handleItemActivation = useCallback(
    (item) => {
      if (!item?.id) {
        console.warn("Dialog onActivate: item or item.id is undefined");
        return;
      }
      switch (item.id) {
        case "dialog-back-button":
          handleBack();
          break;
        case "dialog-title":
        case "dialog-content":
        case "dialog-message-code":
          if (typeof onMessageClick === "function" && item.element) {
            item.element.click();
          }
          break;
        case "dialog-overlay":
          handleClose();
          break;
        default:
          console.warn(`Dialog onActivate: Unknown item id: ${item.id}`);
      }
    },
    [onMessageClick, handleBack, handleClose]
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
        onClose();
      }
    },
    enabledKeys: ["Enter", " ", "Escape"]
  });
  const dialogKeyDownHandler = useCallback(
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
  useEffect(() => {
    if (appendToRoot && el.current) {
      el.current.className = prefixClassName;
      const root = document.querySelector("#root");
      const target = root?.hasChildNodes() ? root?.childNodes[0] : document.body;
      target?.append(el.current);
      return () => {
        el.current?.remove();
      };
    }
  }, [appendToRoot, prefixClassName]);
  useEffect(() => {
    let timeoutId;
    if (isOpen) {
      setShowDialog(true);
      timeoutId = setTimeout(() => {
        dialogOverlayRef?.current?.classList.add(styles.showOverlay);
        dialogRef?.current?.classList.add(styles.show);
        if (dialogRef.current && isKeyboardNavEnabled) {
          dialogRef.current.focus({ preventScroll: true });
        }
      }, 50);
    } else {
      dialogOverlayRef?.current?.classList.remove(styles.showOverlay);
      dialogRef?.current?.classList.remove(styles.show);
      timeoutId = setTimeout(() => {
        setShowDialog(false);
      }, 200);
    }
    return () => {
      clearTimeout(timeoutId);
    };
  }, [isOpen]);
  useEffect(() => {
    if (!showDialog) return void 0;
    let lockedOverlayEl = null;
    let didAttachGuards = false;
    const overlayLockFrame = requestAnimationFrame(() => {
      const overlayNow = dialogOverlayRef.current;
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
  }, [showDialog]);
  const stopPropagation = (event) => {
    event.stopPropagation();
  };
  const renderDialogTitle = () => {
    if (!title) {
      return null;
    } else if (React__default.isValidElement(title)) {
      return title;
    } else if (parseTextAsHTML && typeof title === "string") {
      return (
        // eslint-disable-next-line jsx-a11y/no-static-element-interactions
        /* @__PURE__ */ jsx(
          "div",
          {
            ref: titleRef,
            className: styles.dialogTitle,
            onClick: onMessageClick,
            onKeyDown: elementKeyDown,
            tabIndex: 0,
            dangerouslySetInnerHTML: { __html: DOMPurify.sanitize(title) }
          }
        )
      );
    } else {
      return /* @__PURE__ */ jsx(
        "div",
        {
          ref: titleRef,
          className: styles.dialogTitle,
          onClick: onMessageClick,
          onKeyDown: elementKeyDown,
          role: "button",
          tabIndex: 0,
          children: title
        }
      );
    }
  };
  const renderDialogContent = () => {
    if (!content) {
      return null;
    } else if (React__default.isValidElement(content)) {
      return content;
    } else if (parseTextAsHTML && typeof content === "string") {
      return (
        // eslint-disable-next-line jsx-a11y/no-static-element-interactions
        /* @__PURE__ */ jsx(
          "div",
          {
            ref: contentRef,
            className: styles.dialogContent,
            onClick: onMessageClick,
            onKeyDown: elementKeyDown,
            tabIndex: 0,
            dangerouslySetInnerHTML: { __html: DOMPurify.sanitize(content) }
          }
        )
      );
    } else {
      return /* @__PURE__ */ jsx(
        "div",
        {
          ref: contentRef,
          className: styles.dialogContent,
          onClick: onMessageClick,
          onKeyDown: elementKeyDown,
          role: "button",
          tabIndex: 0,
          children: content
        }
      );
    }
  };
  const renderDialogMessageCode = () => {
    if (!messageCodeText) {
      return null;
    } else if (parseTextAsHTML) {
      return (
        // eslint-disable-next-line jsx-a11y/no-static-element-interactions
        /* @__PURE__ */ jsx(
          "div",
          {
            ref: messageCodeRef,
            className: styles.messageCode,
            onClick: onMessageClick,
            onKeyDown: elementKeyDown,
            dangerouslySetInnerHTML: { __html: DOMPurify.sanitize(messageCodeText) }
          }
        )
      );
    } else {
      return /* @__PURE__ */ jsx(
        "div",
        {
          ref: messageCodeRef,
          className: styles.messageCode,
          onClick: onMessageClick,
          onKeyDown: elementKeyDown,
          role: "button",
          tabIndex: 0,
          children: messageCodeText
        }
      );
    }
  };
  const dialog = /* @__PURE__ */ jsxs(
    "div",
    {
      ref: dialogOverlayRef,
      role: "presentation",
      className: classNames(styles.dialogOverlay, overlayClassName ? `${overlayClassName}` : ""),
      onClick: handleClose,
      onKeyDown: elementKeyDown,
      children: [
        showBack && /* @__PURE__ */ jsx(
          "div",
          {
            ref: backButtonRef,
            className: styles.backButtonWrapper,
            onClick: handleBack,
            onKeyDown: elementKeyDown,
            role: "button",
            tabIndex: 0,
            "aria-label": backAriaLabel,
            children: /* @__PURE__ */ jsx(L, { color: "white", className: styles.backBtn })
          }
        ),
        /* @__PURE__ */ jsxs(
          "div",
          {
            ref: dialogRef,
            role: "dialog",
            "aria-label": dialogAriaLabel,
            tabIndex: -1,
            className: classNames(styles.dialogWrapper, dialogClassName ? `${dialogClassName}` : ""),
            onClick: stopPropagation,
            onKeyDown: (e) => {
              dialogKeyDownHandler(e);
              elementKeyDown(e);
            },
            children: [
              icon ? /* @__PURE__ */ jsx("div", { className: classNames(styles.dialogIcon, isSmallIcon ? styles.smallIcon : ""), children: icon }) : null,
              /* @__PURE__ */ jsxs("div", { className: styles.scrollArea, children: [
                renderDialogTitle(),
                renderDialogContent(),
                renderDialogMessageCode()
              ] }),
              actions && actions.length > 0 ? /* @__PURE__ */ jsx(
                "div",
                {
                  className: classNames(
                    styles.dialogBtn,
                    actions.length > 1 ? styles.dialogBtnWithLine : null
                  ),
                  children: actions.map((action, index) => /* @__PURE__ */ jsx(
                    CurvedButton,
                    {
                      ...action,
                      leftIcon: /* @__PURE__ */ jsx(y, {}),
                      iconColor: action.type === "overlaySecondary" ? "var(--sc-blue-overlay)" : "var(--sc-grey-white)",
                      variant: action.type,
                      type: action.buttonType,
                      onClick: action.onClick,
                      className: action.type === "overlaySecondary" ? styles.mediumButton : "",
                      children: action.label
                    },
                    typeof action?.label === "string" && typeof action?.type === "string" ? `${action.label}-${action.type}-${index}` : `action-${index}`
                  ))
                }
              ) : null,
              customFullFooter ? /* @__PURE__ */ jsx(Fragment, { children: customFullFooter }) : customFooter && /* @__PURE__ */ jsx("div", { className: styles.footerWrapper, children: customFooter })
            ]
          }
        )
      ]
    }
  );
  if (!showDialog) return null;
  return appendToRoot ? createPortal(dialog, el.current) : dialog;
};
Dialog.displayName = "Dialog";

export { Dialog };
