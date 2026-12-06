import { forwardRef, createElement } from 'react';
import n from '../../../defaultAttributes.mjs';

const C = forwardRef(
  ({
    color: e = "currentColor",
    width: t = 24,
    height: i = 24,
    strokeWidth: o = 2,
    className: l = "",
    children: r,
    enableVwConversion: s = true,
    ...a
  }, n$1) => {
    const y = {
      "--icon-width": t,
      "--icon-height": i
    }, { style: u, ...f } = a;
    return createElement(
      "svg",
      {
        ref: n$1,
        ...n("RadioCircularChecked"),
        viewBox: "0 0 24 24",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: t,
        height: i,
        strokeWidth: o,
        style: { ...y, ...u, color: e },
        className: s ? `nitro-icon-responsive-size ${l}` : l,
        ...f
      },
      [
        createElement("circle", { cx: 12, cy: 12, r: 9, stroke: e, strokeWidth: o, key: "circle-0" }),
        createElement("circle", { cx: 12, cy: 12, r: 6, fill: e, key: "circle-1" }),
        ...Array.isArray(r) ? r : [r]
      ]
    );
  }
);
C.displayName = "RadioCircularChecked";

export { C as default };
