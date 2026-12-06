import { jsxs, Fragment, jsx } from 'react/jsx-runtime';
import classNames from 'classnames';
import { forwardRef, useRef, useImperativeHandle, useState, useMemo, useCallback } from 'react';
import y from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/arrows/CaretDown.mjs';
import ActionClip from '../action-clip/ActionClip.js';
import styles from '../action-clip/ActionClip.module.scss.js';
import { Checkbox } from '../checkbox/Checkbox.js';
import { CheckboxGroup } from '../checkbox/CheckboxGroup.js';
import { Drawer } from '../drawer/Drawer.js';
import { IndexBar } from '../index-bar/IndexBar.js';
import { OptionList, OptionListItem } from '../option-list/OptionList.js';
import { useKeyboardNavigation } from '../../utils/a11y/useKeyboardNavigation.js';
import { hasErrorMessages, renderErrorMessages } from '../../utils/error-message/index.js';
import selectStyles from './Select.module.scss.js';
import { groupOptionsByLetter, getUniqueLetters } from './types.js';
import { BasicInput } from '../input/basic-input/BasicInput.js';

const Select = forwardRef(
  ({
    // Mode
    mode = "single",
    // Data-driven (preset mode)
    options,
    value,
    defaultValue,
    onChange,
    onOptionCheckChange,
    // Drawer config
    drawerTitle = "Select",
    drawerHeight,
    showSearch = false,
    searchPlaceholder = "Search...",
    showIndexBar = false,
    confirmLabel = "Done",
    closeOnOverlayClick = true,
    // Custom content
    drawerContent,
    renderSelectedValue,
    // Selected item customization
    renderSelectedItem,
    chipMode = "text",
    selectedItemClipProps,
    ActionClipComponent,
    // Display
    placeholder = "Select",
    dropdownIcon,
    displayMode = "label",
    // Events
    onOpen,
    onClose,
    onFocus,
    onBlur,
    onKeyDown: originalOnKeyDown,
    // Accessibility
    enableKeyboardNavigation,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    // Styling
    className,
    disabled = false,
    showBottomBorder = true,
    // Error handling
    status,
    errMessage,
    // Drawer passthrough
    drawerProps,
    // Option item display
    showOptionArrow = false
  }, ref) => {
    const isKeyboardNavEnabled = enableKeyboardNavigation ?? false;
    const selectRef = useRef(null);
    useImperativeHandle(ref, () => selectRef.current, []);
    const listRef = useRef(null);
    const [isOpen, setIsOpen] = useState(false);
    const [searchValue, setSearchValue] = useState("");
    const [activeLetter, setActiveLetter] = useState();
    const [internalValue, setInternalValue] = useState(() => {
      if (defaultValue) {
        return Array.isArray(defaultValue) ? defaultValue : [defaultValue];
      }
      return [];
    });
    const lastEmittedValueRef = useRef(internalValue);
    const isControlled = value !== void 0;
    const selectedIds = useMemo(() => {
      if (isControlled) {
        if (Array.isArray(value)) return value;
        if (value) return [value];
        return [];
      }
      return internalValue;
    }, [isControlled, value, internalValue]);
    const selectedOptions = useMemo(() => {
      if (!options) return [];
      return options.filter((opt) => selectedIds.includes(opt.id));
    }, [options, selectedIds]);
    const filteredOptions = useMemo(() => {
      if (!options) return [];
      if (!searchValue.trim()) return options;
      const search = searchValue.toLowerCase().trim();
      return options.filter(
        (opt) => opt.label.toLowerCase().includes(search) || opt.subLabel?.toLowerCase().includes(search)
      );
    }, [options, searchValue]);
    const groupedOptions = useMemo(() => {
      if (!showIndexBar) return null;
      return groupOptionsByLetter(filteredOptions);
    }, [filteredOptions, showIndexBar]);
    const indexLetters = useMemo(() => {
      if (!showIndexBar || !options) return [];
      return getUniqueLetters(filteredOptions);
    }, [showIndexBar, options, filteredOptions]);
    const handleOpen = useCallback(() => {
      if (disabled) return;
      if (options && options.length > 0) {
        setIsOpen(true);
        setSearchValue("");
        if (isControlled && mode === "multiple") {
          let controlledIds;
          if (Array.isArray(value)) {
            controlledIds = value;
          } else if (value) {
            controlledIds = [value];
          } else {
            controlledIds = [];
          }
          setInternalValue(controlledIds);
        }
        onOpen?.();
      }
    }, [disabled, options, onOpen, isControlled, mode, value]);
    const handleClose = useCallback(() => {
      setIsOpen(false);
      setSearchValue("");
      onClose?.();
    }, [onClose]);
    useImperativeHandle(ref, () => {
      const dom = selectRef.current;
      if (!dom) return null;
      return Object.assign(dom, {
        open: () => setIsOpen(true),
        close: handleClose,
        isOpen: () => isOpen
      });
    }, [handleClose, isOpen]);
    const handleFocus = useCallback(
      (event) => {
        if (disabled) return;
        onFocus?.(event);
      },
      [onFocus, disabled]
    );
    const handleBlur = useCallback(
      (event) => {
        if (disabled) return;
        onBlur?.(event);
      },
      [onBlur, disabled]
    );
    const handleSelect = useCallback(
      (optionId) => {
        if (mode === "single") {
          const isSameSelection = selectedIds[0] === optionId;
          const newValue = [optionId];
          if (!isSameSelection) {
            if (!isControlled) {
              setInternalValue(newValue);
            }
            const selectedOpts = options?.filter((opt) => newValue.includes(opt.id)) ?? [];
            onChange?.(optionId, selectedOpts);
            lastEmittedValueRef.current = newValue;
          }
          if (selectRef.current) {
            const blurEvent = {
              target: selectRef.current,
              currentTarget: selectRef.current
            };
            handleBlur(blurEvent);
          }
          handleClose();
        }
      },
      [mode, isControlled, options, onChange, handleBlur, handleClose, selectedIds]
    );
    const handleCheckboxGroupChange = useCallback(
      (newValues) => {
        const previousSet = new Set(internalValue);
        const nextSet = new Set(newValues);
        let toggledId;
        let checked;
        for (const id of newValues) {
          if (!previousSet.has(id)) {
            toggledId = id;
            checked = true;
            break;
          }
        }
        if (!toggledId) {
          for (const id of internalValue) {
            if (!nextSet.has(id)) {
              toggledId = id;
              checked = false;
              break;
            }
          }
        }
        setInternalValue(newValues);
        if (mode !== "multiple" || !toggledId || checked === void 0) {
          return;
        }
        const toggledOption = options?.find((opt) => opt.id === toggledId);
        if (!toggledOption) {
          return;
        }
        const checkedOptions = options?.filter((opt) => nextSet.has(opt.id)) ?? [];
        onOptionCheckChange?.({
          option: toggledOption,
          checked,
          checkedValues: newValues,
          checkedOptions
        });
      },
      [internalValue, mode, onOptionCheckChange, options]
    );
    const handleConfirm = useCallback(() => {
      if (mode === "multiple") {
        const baseValue = isControlled ? selectedIds : lastEmittedValueRef.current;
        const baseSet = new Set(baseValue);
        const isSameSelection = internalValue.length === baseValue.length && internalValue.every((id) => baseSet.has(id));
        if (!isSameSelection) {
          const selectedOpts = options?.filter((opt) => internalValue.includes(opt.id)) ?? [];
          onChange?.(internalValue, selectedOpts);
          lastEmittedValueRef.current = internalValue;
        }
        if (selectRef.current) {
          const blurEvent = {
            target: selectRef.current,
            currentTarget: selectRef.current
          };
          handleBlur(blurEvent);
        }
      }
      handleClose();
    }, [
      mode,
      internalValue,
      options,
      onChange,
      handleBlur,
      handleClose,
      isControlled,
      selectedIds
    ]);
    const handleRemove = useCallback(
      (optionId) => {
        const newIds = selectedIds.filter((id) => id !== optionId);
        if (!isControlled) {
          setInternalValue(newIds);
        }
        const selectedOpts = options?.filter((opt) => newIds.includes(opt.id)) ?? [];
        onChange?.(mode === "single" ? newIds[0] ?? "" : newIds, selectedOpts);
        lastEmittedValueRef.current = newIds;
      },
      [selectedIds, isControlled, options, onChange, mode]
    );
    const handleLetterSelect = useCallback((letter) => {
      setActiveLetter(letter);
      const element = document.querySelector(`#select-group-${letter}`);
      if (element && listRef.current) {
        const listTop = listRef.current.getBoundingClientRect().top;
        const elTop = element.getBoundingClientRect().top;
        listRef.current.scrollTop += elTop - listTop;
      }
    }, []);
    const navigationItems = useMemo(
      () => [
        {
          id: "select-trigger",
          element: null,
          disabled: false
        }
      ],
      []
    );
    const { handleKeyDown } = useKeyboardNavigation({
      items: navigationItems,
      currentIndex: 0,
      direction: "vertical",
      originalOnKeyDown,
      wrap: false,
      onActivate: handleOpen,
      customKeys: {
        Escape: () => {
          if (isOpen) {
            handleClose();
          }
        }
      },
      enabledKeys: ["Enter", " ", "Escape"],
      enableKeyboardNavigation: isKeyboardNavEnabled
    });
    const renderOptionContent = (option) => {
      switch (displayMode) {
        case "icon":
          return option.icon ? /* @__PURE__ */ jsx("span", { className: selectStyles.flagStyle, children: option.icon }) : option.label;
        case "both":
          return /* @__PURE__ */ jsxs("div", { className: selectStyles.bothStyle, children: [
            option.icon && /* @__PURE__ */ jsx("span", { className: selectStyles.flagStyle, children: option.icon }),
            /* @__PURE__ */ jsx("span", { className: selectStyles.primaryLabelGap, children: option.label })
          ] });
        default:
          return option.label;
      }
    };
    const renderSingleSelectedItem = (option) => {
      const content = renderOptionContent(option);
      const removeHandler = () => handleRemove(option.id);
      if (renderSelectedItem) {
        const shouldShowRemove = mode === "multiple" || mode === "single" && chipMode === "chip";
        return /* @__PURE__ */ jsx("div", { className: selectStyles.selectedItem, children: renderSelectedItem(option, shouldShowRemove ? removeHandler : void 0) }, option.id);
      }
      if (mode === "single" && chipMode === "text") {
        return /* @__PURE__ */ jsx("div", { className: selectStyles.selectedItem, children: content }, option.id);
      }
      const ClipComponent = ActionClipComponent ?? ActionClip;
      const clipProps = {
        content,
        onRemove: removeHandler,
        showRemove: selectedItemClipProps?.showRemove ?? true,
        disabled
      };
      return /* @__PURE__ */ jsx(
        "div",
        {
          className: classNames(selectStyles.selectedItem, selectedItemClipProps?.className),
          style: selectedItemClipProps?.style,
          children: /* @__PURE__ */ jsx(ClipComponent, { ...clipProps })
        },
        option.id
      );
    };
    const renderSelectedDisplay = () => {
      if (renderSelectedValue && selectedOptions.length > 0) {
        return renderSelectedValue(selectedOptions);
      }
      if (selectedOptions.length === 0) {
        return /* @__PURE__ */ jsx("span", { className: styles.placeholder, children: placeholder });
      }
      return /* @__PURE__ */ jsx("div", { children: selectedOptions.map((option) => renderSingleSelectedItem(option)) });
    };
    const renderSingleOptionItems = (opts) => opts.map((option) => /* @__PURE__ */ jsx(
      OptionListItem,
      {
        icon: option.icon,
        label: option.label,
        subLabel: option.subLabel,
        selected: selectedIds.includes(option.id),
        disabled: option.disabled,
        onClick: () => !option.disabled && handleSelect(option.id),
        "aria-label": option.label,
        showArrow: showOptionArrow
      },
      option.id
    ));
    const renderSingleOptionList = () => {
      if (groupedOptions) {
        return /* @__PURE__ */ jsx("div", { className: selectStyles.listContainer, children: /* @__PURE__ */ jsx(OptionList, { ref: listRef, showIndexBar: true, children: groupedOptions.map(({ letter, options: groupOpts }) => /* @__PURE__ */ jsx("div", { id: `select-group-${letter}`, children: renderSingleOptionItems(groupOpts) }, letter)) }) });
      }
      return /* @__PURE__ */ jsx(OptionList, { ref: listRef, children: renderSingleOptionItems(filteredOptions) });
    };
    const renderMultipleOptionList = () => {
      const renderCheckboxes = (opts) => opts.map((option) => /* @__PURE__ */ jsx("div", { className: selectStyles.checkboxItem, children: /* @__PURE__ */ jsx(Checkbox, { value: option.id, disabled: option.disabled, "aria-label": option.label, children: /* @__PURE__ */ jsxs("div", { className: selectStyles.itemContent, children: [
        option.icon && /* @__PURE__ */ jsx("span", { className: selectStyles.itemIcon, children: option.icon }),
        /* @__PURE__ */ jsxs("div", { className: selectStyles.itemLabels, children: [
          /* @__PURE__ */ jsx("span", { className: selectStyles.itemPrimaryLabel, children: option.label }),
          option.subLabel && /* @__PURE__ */ jsx("span", { className: selectStyles.itemSecondaryLabel, children: option.subLabel })
        ] })
      ] }) }) }, option.id));
      if (groupedOptions) {
        return /* @__PURE__ */ jsx("div", { className: selectStyles.listContainer, children: /* @__PURE__ */ jsx(
          CheckboxGroup,
          {
            name: "select-options",
            value: internalValue,
            onChange: handleCheckboxGroupChange,
            orientation: "vertical",
            children: /* @__PURE__ */ jsx(OptionList, { ref: listRef, showIndexBar: true, multipleMode: true, children: groupedOptions.map(({ letter, options: groupOpts }) => /* @__PURE__ */ jsx("div", { id: `select-group-${letter}`, children: renderCheckboxes(groupOpts) }, letter)) })
          }
        ) });
      }
      return /* @__PURE__ */ jsx(
        CheckboxGroup,
        {
          name: "select-options",
          value: internalValue,
          onChange: handleCheckboxGroupChange,
          orientation: "vertical",
          children: /* @__PURE__ */ jsx(OptionList, { ref: listRef, multipleMode: true, children: renderCheckboxes(filteredOptions) })
        }
      );
    };
    const renderPresetDrawerContent = () => {
      return /* @__PURE__ */ jsxs("div", { className: selectStyles.drawerContent, children: [
        showSearch && /* @__PURE__ */ jsx("div", { className: selectStyles.searchContainer, children: /* @__PURE__ */ jsx(
          BasicInput,
          {
            value: searchValue,
            onChange: (e) => setSearchValue(e.target.value),
            placeholder: searchPlaceholder,
            "aria-label": "Search options"
          }
        ) }),
        /* @__PURE__ */ jsx("div", { className: selectStyles.optionsList, children: mode === "single" ? renderSingleOptionList() : renderMultipleOptionList() }),
        showIndexBar && /* @__PURE__ */ jsx(
          IndexBar,
          {
            letters: indexLetters,
            activeLetter,
            onLetterSelect: handleLetterSelect
          }
        )
      ] });
    };
    const drawerContentToRender = drawerContent ?? (options ? renderPresetDrawerContent() : null);
    const hasErrors = hasErrorMessages(status, errMessage);
    const selectId = "select-trigger";
    const errorId = hasErrors ? `${selectId}-error` : void 0;
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs(
        "div",
        {
          className: classNames(selectStyles.select, className),
          "data-disabled": disabled ? "true" : "false",
          "aria-disabled": disabled ? "true" : "false",
          children: [
            /* @__PURE__ */ jsx(
              "div",
              {
                id: selectId,
                ref: selectRef,
                className: styles.multiSelect,
                tabIndex: disabled ? -1 : 0,
                role: "combobox",
                "aria-expanded": isOpen,
                "aria-haspopup": "listbox",
                "aria-controls": "select-drawer-listbox",
                "aria-label": ariaLabel ?? placeholder,
                "aria-labelledby": ariaLabelledBy,
                "aria-invalid": status === "error" ? "true" : void 0,
                "aria-describedby": errorId,
                "aria-disabled": disabled ? "true" : void 0,
                onClick: handleOpen,
                onFocus: handleFocus,
                onBlur: handleBlur,
                onKeyDown: disabled ? void 0 : handleKeyDown,
                children: /* @__PURE__ */ jsxs(
                  "div",
                  {
                    className: classNames(styles.selectWrapper, {
                      [styles.filled]: selectedOptions.length > 0,
                      [styles.selectNoBorder]: !showBottomBorder
                    }),
                    "data-disabled": disabled ? "true" : "false",
                    "aria-disabled": disabled ? "true" : "false",
                    children: [
                      renderSelectedDisplay(),
                      dropdownIcon ?? /* @__PURE__ */ jsx(y, { width: 24, height: 24 })
                    ]
                  }
                )
              }
            ),
            /* @__PURE__ */ jsx(
              Drawer,
              {
                show: isOpen,
                title: drawerTitle,
                height: drawerHeight ?? (showIndexBar ? "92%" : "60vh"),
                closeOnOverlayClick,
                onClose: handleClose,
                customContent: typeof drawerContentToRender === "function" ? drawerContentToRender(handleClose) : drawerContentToRender,
                confirmBtnLabel: mode === "multiple" && !drawerContent ? confirmLabel : void 0,
                onConfirm: mode === "multiple" ? handleConfirm : void 0,
                enableKeyboardNavigation: isKeyboardNavEnabled,
                ...drawerProps
              }
            )
          ]
        }
      ),
      renderErrorMessages({
        status,
        errMessage,
        errorId
      })
    ] });
  }
);
Select.displayName = "Select";

export { Select };
