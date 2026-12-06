import { jsxs, jsx } from 'react/jsx-runtime';
import k from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/math-finance/X.mjs';
import styles from './ActionClip.module.scss.js';

const ActionClip = ({
  content,
  showRemove = true,
  onRemove,
  disabled = false
}) => {
  return /* @__PURE__ */ jsxs(
    "span",
    {
      className: styles.actionClip,
      "data-disabled": disabled ? "true" : "false",
      "aria-disabled": disabled ? "true" : "false",
      children: [
        /* @__PURE__ */ jsx("span", { className: styles.label, children: content }),
        showRemove && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: styles.removeBtn,
            onClick: disabled ? void 0 : (e) => {
              e.stopPropagation();
              onRemove?.();
            },
            disabled,
            "aria-label": "Remove",
            children: /* @__PURE__ */ jsx(k, { width: 16, height: 16, color: "#212121" })
          }
        )
      ]
    }
  );
};

export { ActionClip as default };
