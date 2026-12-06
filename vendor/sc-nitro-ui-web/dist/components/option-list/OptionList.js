import { jsx, Fragment, jsxs } from 'react/jsx-runtime';
import classNames from 'classnames';
import React__default, { forwardRef, useContext, createContext } from 'react';
import ListItem from '../list-item/ListItem.js';
import styles from './OptionList.module.scss.js';

const OptionListContext = createContext({});
const OptionList = forwardRef(
  ({
    children,
    showIndexBar = false,
    multipleMode = true,
    className,
    role,
    "aria-label": ariaLabel
  }, ref) => {
    const contextValue = React__default.useMemo(() => ({ listRole: role }), [role]);
    return /* @__PURE__ */ jsx(OptionListContext.Provider, { value: contextValue, children: /* @__PURE__ */ jsx(
      "div",
      {
        ref,
        role,
        "aria-label": role ? ariaLabel : void 0,
        tabIndex: 0,
        className: classNames(
          styles.optionList,
          {
            [styles.withIndexBar]: showIndexBar,
            [styles.multipleMode]: multipleMode
          },
          className
        ),
        children
      }
    ) });
  }
);
OptionList.displayName = "OptionList";
const OptionListItem = ({
  rightIcon,
  icon,
  label,
  subLabel,
  subLabelValue,
  disabled = false,
  onClick,
  children: titleSlotContent,
  customChildren,
  className,
  "aria-label": ariaLabel,
  selected = false,
  "aria-selected": ariaSelected,
  showArrow
}) => {
  const rightIconElement = React__default.isValidElement(rightIcon) ? rightIcon : null;
  const rightIconHasClick = !!rightIconElement?.props.onClick;
  const resolvedRightIcon = rightIconHasClick ? /* @__PURE__ */ jsx(
    "button",
    {
      type: "button",
      "aria-label": rightIconElement.props["aria-label"],
      onClick: rightIconElement.props.onClick,
      disabled,
      children: /* @__PURE__ */ jsx("span", { style: { pointerEvents: "none" }, children: rightIcon })
    }
  ) : rightIcon;
  const { listRole } = useContext(OptionListContext);
  const itemRole = listRole === "listbox" ? "option" : void 0;
  const resolvedAriaSelected = itemRole === "option" ? ariaSelected ?? (selected || void 0) : void 0;
  const borderStyle = { borderBottom: "1px solid var(--nitro-dark-90)" };
  const selectedClassName = classNames(className, { [styles.selected]: selected });
  if (customChildren) {
    return /* @__PURE__ */ jsx(Fragment, { children: customChildren });
  }
  if (titleSlotContent) {
    return /* @__PURE__ */ jsx(
      ListItem,
      {
        role: itemRole,
        "aria-label": ariaLabel,
        "aria-selected": resolvedAriaSelected,
        style: borderStyle,
        className: selectedClassName,
        leftIndicator: icon,
        title: /* @__PURE__ */ jsx("div", { className: styles.itemContent, children: titleSlotContent }),
        showArrow: (showArrow ?? !!onClick) || !!resolvedRightIcon,
        arrowIcon: resolvedRightIcon,
        onClick,
        disabled,
        "data-testid": "option-list-item"
      }
    );
  }
  let subtitle = subLabel;
  if (typeof subLabel === "string" && subLabelValue) {
    subtitle = /* @__PURE__ */ jsxs("span", { children: [
      /* @__PURE__ */ jsx("span", { children: subLabel }),
      /* @__PURE__ */ jsx("span", { style: { color: "var(--nitro-form-grey-black)", marginLeft: 4 }, children: subLabelValue })
    ] });
  }
  return /* @__PURE__ */ jsx(
    ListItem,
    {
      role: itemRole,
      "aria-label": ariaLabel,
      "aria-selected": resolvedAriaSelected,
      style: borderStyle,
      className: selectedClassName,
      leftIndicator: icon,
      title: label,
      subtitle,
      showArrow: (showArrow ?? !!onClick) || !!resolvedRightIcon,
      arrowIcon: resolvedRightIcon,
      onClick,
      disabled,
      "data-testid": "option-list-item"
    }
  );
};
OptionListItem.displayName = "OptionListItem";

export { OptionList, OptionListItem };
