import { forwardRef, createElement } from 'react';
import n from '../../../../defaultAttributes.mjs';

const w = forwardRef(
  ({
    color: e = "currentColor",
    width: r = 16,
    height: o = 16,
    strokeWidth: n$1 = 1,
    className: s = "",
    children: t,
    enableVwConversion: i = true,
    ...p
  }, l) => {
    const u = {
      "--icon-width": r,
      "--icon-height": o
    }, { style: c, ...f } = p;
    return createElement(
      "svg",
      {
        ref: l,
        ...n("CaretUp"),
        viewBox: "0 0 16 16",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: r,
        height: o,
        strokeWidth: n$1,
        style: { ...u, ...c, color: e },
        className: i ? `nitro-icon-responsive-size ${s}` : s,
        ...f
      },
      [
        createElement("path", { d: "M3 10L8 5L13 10", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: n$1, key: "path-0" }),
        ...Array.isArray(t) ? t : [t]
      ]
    );
  }
);
w.displayName = "CaretUp";

export { w as default };
