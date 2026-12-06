import { jsx, jsxs } from 'react/jsx-runtime';
import classNames from 'classnames';
import { useId, useState } from 'react';
import d from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/arrows/ArrowSquareUpRight.mjs';
import y from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/arrows/CaretDown.mjs';
import w$1 from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/arrows/CaretUp.mjs';
import w from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/math-finance/Minus.mjs';
import k from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/math-finance/Plus.mjs';
import AccordionContent from './AccordionContent.js';
import styles from './Accordions.module.scss.js';

const Accordions = ({
  items,
  colorMode,
  allowMultiple = false,
  onToggle,
  animation = true
}) => {
  const instanceId = useId();
  const [openIndexes, setOpenIndexes] = useState([]);
  const handleClick = (item, idx) => {
    if (onToggle) onToggle(item);
    if (item.isLink) {
      return;
    }
    if (allowMultiple) {
      setOpenIndexes(
        (prev) => prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
      );
    } else {
      setOpenIndexes((prev) => prev[0] === idx ? [] : [idx]);
    }
  };
  return /* @__PURE__ */ jsx("div", { className: styles.accordionContainer, role: "list", children: items.map((item, idx) => {
    const isOpen = openIndexes.includes(idx);
    const iconStyle = {
      width: 24,
      height: 24
    };
    let icon;
    if (colorMode) {
      if (item.isLink) {
        icon = /* @__PURE__ */ jsx(d, { ...iconStyle });
      } else {
        icon = isOpen ? /* @__PURE__ */ jsx(w, { ...iconStyle }) : /* @__PURE__ */ jsx(k, { ...iconStyle });
      }
    } else {
      icon = isOpen ? /* @__PURE__ */ jsx(w$1, { ...iconStyle }) : /* @__PURE__ */ jsx(y, { ...iconStyle });
    }
    return /* @__PURE__ */ jsxs("div", { className: styles.accordionItem, role: "listitem", children: [
      /* @__PURE__ */ jsxs(
        "button",
        {
          className: classNames(colorMode && styles.openHeader, styles.accordionHeader),
          onClick: () => handleClick(item, idx),
          type: "button",
          id: `${instanceId}-header-${idx}`,
          "aria-expanded": isOpen,
          "aria-controls": `${instanceId}-panel-${idx}`,
          children: [
            /* @__PURE__ */ jsx("div", { className: styles.titleText, children: item.title }),
            /* @__PURE__ */ jsx("div", { className: styles.iconWrapper, children: icon })
          ]
        }
      ),
      /* @__PURE__ */ jsx(
        "div",
        {
          id: `${instanceId}-panel-${idx}`,
          role: "region",
          "aria-labelledby": `${instanceId}-header-${idx}`,
          children: /* @__PURE__ */ jsx(
            AccordionContent,
            {
              isOpen,
              useContentGap: item.useContentGap,
              content: item.content,
              animation
            }
          )
        }
      )
    ] }, item.title);
  }) });
};
Accordions.displayName = "Accordions";

export { Accordions };
