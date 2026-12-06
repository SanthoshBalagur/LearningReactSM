import { forwardRef, createElement } from 'react';
import n from '../../../../defaultAttributes.mjs';

const y = forwardRef(
  ({
    color: e = "currentColor",
    width: o = 16,
    height: r = 16,
    strokeWidth: n$1 = 1,
    className: s = "",
    children: t,
    enableVwConversion: i = true,
    ...p
  }, w) => {
    const l = {
      "--icon-width": o,
      "--icon-height": r
    }, { style: u, ...c } = p;
    return createElement(
      "svg",
      {
        ref: w,
        ...n("CaretDown"),
        viewBox: "0 0 16 16",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: o,
        height: r,
        strokeWidth: n$1,
        style: { ...l, ...u, color: e },
        className: i ? `nitro-icon-responsive-size ${s}` : s,
        ...c
      },
      [
        createElement("path", { d: "M13 6L8 11L3 6", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: n$1, key: "path-0" }),
        ...Array.isArray(t) ? t : [t]
      ]
    );
  }
);
y.displayName = "CaretDown";

export { y as default };
