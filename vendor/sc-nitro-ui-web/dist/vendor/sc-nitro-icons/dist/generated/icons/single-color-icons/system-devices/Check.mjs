import { forwardRef, createElement } from 'react';
import n from '../../../../defaultAttributes.mjs';

const k = forwardRef(
  ({
    color: t = "currentColor",
    width: o = 16,
    height: r = 16,
    strokeWidth: n$1 = 1,
    className: s = "",
    children: e,
    enableVwConversion: a = true,
    ...c
  }, p) => {
    const l = {
      "--icon-width": o,
      "--icon-height": r
    }, { style: u, ...f } = c;
    return createElement(
      "svg",
      {
        ref: p,
        ...n("Check"),
        viewBox: "0 0 16 16",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: o,
        height: r,
        strokeWidth: n$1,
        style: { ...l, ...u, color: t },
        className: a ? `nitro-icon-responsive-size ${s}` : s,
        ...f
      },
      [
        createElement("path", { d: "M13.5 4.50031L6.5 11.5L3 8.00031", stroke: t, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: n$1, key: "path-0" }),
        ...Array.isArray(e) ? e : [e]
      ]
    );
  }
);
k.displayName = "Check";

export { k as default };
