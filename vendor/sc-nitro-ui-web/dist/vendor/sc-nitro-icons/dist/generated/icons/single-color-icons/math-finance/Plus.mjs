import { forwardRef, createElement } from 'react';
import n from '../../../../defaultAttributes.mjs';

const k = forwardRef(
  ({
    color: e = "currentColor",
    width: n$1 = 16,
    height: s = 16,
    strokeWidth: t = 1,
    className: i = "",
    children: o,
    enableVwConversion: a = true,
    ...p
  }, u) => {
    const l = {
      "--icon-width": n$1,
      "--icon-height": s
    }, { style: y, ...c } = p;
    return createElement(
      "svg",
      {
        ref: u,
        ...n("Plus"),
        viewBox: "0 0 16 16",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: n$1,
        height: s,
        strokeWidth: t,
        style: { ...l, ...y, color: e },
        className: a ? `nitro-icon-responsive-size ${i}` : i,
        ...c
      },
      [
        createElement("path", { d: "M2.5 8H13.5", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: t, key: "path-0" }),
        createElement("path", { d: "M8 2.5V13.5", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: t, key: "path-1" }),
        ...Array.isArray(o) ? o : [o]
      ]
    );
  }
);
k.displayName = "Plus";

export { k as default };
