import { jsxs, jsx } from 'react/jsx-runtime';
import { Checkbox } from '../checkbox/Checkbox.js';
import styles from './TermCondition.module.scss.js';

const TermCondition = ({
  customContent,
  checkboxFillColor,
  ...checkboxProps
}) => {
  return /* @__PURE__ */ jsxs("div", { className: styles.termConditionContainer, children: [
    /* @__PURE__ */ jsx("div", { className: styles.checkboxWrapper, children: /* @__PURE__ */ jsx(Checkbox, { ...checkboxProps, checkboxFillColor }) }),
    /* @__PURE__ */ jsx("div", { children: customContent })
  ] });
};

export { TermCondition };
