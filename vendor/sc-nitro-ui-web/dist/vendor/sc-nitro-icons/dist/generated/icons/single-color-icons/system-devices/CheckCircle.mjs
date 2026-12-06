import { forwardRef, createElement } from 'react';
import n from '../../../../defaultAttributes.mjs';

const f = forwardRef(
  ({
    color: e = "currentColor",
    width: n$1 = 16,
    height: s = 16,
    strokeWidth: r = 1,
    className: i = "",
    children: t,
    enableVwConversion: a = true,
    ...c
  }, p) => {
    const C = {
      "--icon-width": n$1,
      "--icon-height": s
    }, { style: l, ...u } = c;
    return createElement(
      "svg",
      {
        ref: p,
        ...n("CheckCircle"),
        viewBox: "0 0 16 16",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: n$1,
        height: s,
        strokeWidth: r,
        style: { ...C, ...l, color: e },
        className: a ? `nitro-icon-responsive-size ${i}` : i,
        ...u
      },
      [
        createElement("path", { d: "M8 14C11.3137 14 14 11.3137 14 8C14 4.68629 11.3137 2 8 2C4.68629 2 2 4.68629 2 8C2 11.3137 4.68629 14 8 14Z", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: r, key: "path-0" }),
        createElement("path", { d: "M10.75 6.5L7.08331 10L5.25 8.25", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: r, key: "path-1" }),
        ...Array.isArray(t) ? t : [t]
      ]
    );
  }
);
f.displayName = "CheckCircle";

export { f as default };
