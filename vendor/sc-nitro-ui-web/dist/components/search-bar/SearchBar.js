import { jsxs, jsx } from 'react/jsx-runtime';
import classNames from 'classnames';
import { forwardRef, useState, useRef, useEffect, useCallback } from 'react';
import L from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/arrows/CaretLeft.mjs';
import f from '../../vendor/sc-nitro-icons/dist/generated/icons/multiple-color-icons/HeroSearch.mjs';
import y from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/XSolid.mjs';
import styles from './SearchBar.module.scss.js';

const SearchBar = forwardRef(
  ({
    className,
    value,
    onChange,
    onClear,
    disabled,
    placeholder = "Search...",
    customPlaceholder,
    variant = "page",
    backIcon,
    searchIcon,
    clearIcon,
    onBackClick,
    onSearchClick,
    id,
    name,
    role = "search",
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    ...props
  }, ref) => {
    const [isFocused, setIsFocused] = useState(false);
    const inputRef = useRef(null);
    useEffect(() => {
      if (typeof ref === "function") {
        ref(inputRef.current);
      } else if (ref) {
        ref.current = inputRef.current;
      }
    }, [ref]);
    const handleFocus = useCallback(() => {
      setIsFocused(true);
    }, []);
    const handleBlur = useCallback(() => {
      setIsFocused(false);
    }, []);
    const handleClearClick = useCallback(() => {
      if (onChange && inputRef.current) {
        const event = {
          target: inputRef.current,
          currentTarget: inputRef.current
        };
        inputRef.current.value = "";
        onChange(event);
      }
      onClear?.();
      inputRef.current?.focus();
    }, [onChange, onClear]);
    const shouldShowBackIcon = variant === "header" && backIcon !== null;
    const shouldShowSearchIcon = variant === "page" && searchIcon !== null;
    const shouldShowClearIcon = clearIcon !== null && value.length > 0;
    const renderBackIcon = backIcon === void 0 ? /* @__PURE__ */ jsx(L, { color: "#0473EA" }) : backIcon;
    const renderSearchIcon = searchIcon === void 0 ? /* @__PURE__ */ jsx(f, {}) : searchIcon;
    const renderClearIcon = clearIcon === void 0 ? /* @__PURE__ */ jsx(y, { color: variant === "header" ? "#6B6E73" : "#B2B2B2" }) : clearIcon;
    const showCustomPlaceholder = (customPlaceholder ?? false) && !isFocused && !value;
    return /* @__PURE__ */ jsxs(
      "div",
      {
        className: classNames(styles.searchBar, styles[variant], className),
        role,
        "aria-label": ariaLabel,
        "aria-labelledby": ariaLabelledby,
        "data-disabled": disabled ? "true" : "false",
        "aria-disabled": disabled ? "true" : "false",
        ...props,
        children: [
          shouldShowBackIcon && /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              className: styles.backButton,
              onClick: onBackClick,
              "aria-label": "Go back",
              tabIndex: 0,
              disabled,
              children: renderBackIcon
            }
          ),
          /* @__PURE__ */ jsxs("div", { className: styles.inputWrapper, children: [
            showCustomPlaceholder && /* @__PURE__ */ jsx("div", { className: styles.customPlaceholder, children: customPlaceholder }),
            /* @__PURE__ */ jsx(
              "input",
              {
                ref: inputRef,
                type: "text",
                className: styles.input,
                value,
                onChange,
                onFocus: handleFocus,
                onBlur: handleBlur,
                placeholder: showCustomPlaceholder ? "" : placeholder,
                id,
                name,
                disabled,
                "aria-label": ariaLabel ?? placeholder
              }
            )
          ] }),
          shouldShowSearchIcon && !shouldShowClearIcon && /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              className: styles.searchButton,
              onClick: onSearchClick,
              "aria-label": "Search",
              tabIndex: 0,
              disabled,
              children: renderSearchIcon
            }
          ),
          shouldShowClearIcon && /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              className: styles.clearButton,
              onClick: handleClearClick,
              "aria-label": "Clear search",
              tabIndex: 0,
              disabled,
              children: renderClearIcon
            }
          )
        ]
      }
    );
  }
);
SearchBar.displayName = "SearchBar";

export { SearchBar };
