import { forwardRef, createElement } from 'react';
import n from '../../../../defaultAttributes.mjs';

const y = forwardRef(
  ({
    color: e = "currentColor",
    width: r = 16,
    height: o = 16,
    strokeWidth: n$1 = 1,
    className: s = "",
    children: t,
    enableVwConversion: a = true,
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
        ...n("CaretRight"),
        viewBox: "0 0 16 16",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: r,
        height: o,
        strokeWidth: n$1,
        style: { ...u, ...c, color: e },
        className: a ? `nitro-icon-responsive-size ${s}` : s,
        ...f
      },
      [
        createElement("path", { d: "M6 3L11 8L6 13", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: n$1, key: "path-0" }),
        ...Array.isArray(t) ? t : [t]
      ]
    );
  }
);
y.displayName = "CaretRight";

export { y as default };
