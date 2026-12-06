import { forwardRef, createElement } from 'react';
import n from '../../../../defaultAttributes.mjs';

const L = forwardRef(
  ({
    color: e = "currentColor",
    width: r = 16,
    height: o = 16,
    strokeWidth: n$1 = 1,
    className: s = "",
    children: t,
    enableVwConversion: i = true,
    ...f
  }, p) => {
    const l = {
      "--icon-width": r,
      "--icon-height": o
    }, { style: u, ...c } = f;
    return createElement(
      "svg",
      {
        ref: p,
        ...n("CaretLeft"),
        viewBox: "0 0 16 16",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: r,
        height: o,
        strokeWidth: n$1,
        style: { ...l, ...u, color: e },
        className: i ? `nitro-icon-responsive-size ${s}` : s,
        ...c
      },
      [
        createElement("path", { d: "M10 13L5 8L10 3", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: n$1, key: "path-0" }),
        ...Array.isArray(t) ? t : [t]
      ]
    );
  }
);
L.displayName = "CaretLeft";

export { L as default };
