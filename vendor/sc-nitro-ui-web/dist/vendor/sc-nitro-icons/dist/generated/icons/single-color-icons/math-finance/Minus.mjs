import { forwardRef, createElement } from 'react';
import n from '../../../../defaultAttributes.mjs';

const w = forwardRef(
  ({
    color: e = "currentColor",
    width: o = 16,
    height: r = 16,
    strokeWidth: n$1 = 1,
    className: s = "",
    children: t,
    enableVwConversion: a = true,
    ...u
  }, p) => {
    const l = {
      "--icon-width": o,
      "--icon-height": r
    }, { style: c, ...f } = u;
    return createElement(
      "svg",
      {
        ref: p,
        ...n("Minus"),
        viewBox: "0 0 16 16",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: o,
        height: r,
        strokeWidth: n$1,
        style: { ...l, ...c, color: e },
        className: a ? `nitro-icon-responsive-size ${s}` : s,
        ...f
      },
      [
        createElement("path", { d: "M2.5 8H13.5", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: n$1, key: "path-0" }),
        ...Array.isArray(t) ? t : [t]
      ]
    );
  }
);
w.displayName = "Minus";

export { w as default };
