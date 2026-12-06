import { forwardRef, createElement } from 'react';
import n from '../../../../defaultAttributes.mjs';

const d = forwardRef(
  ({
    color: r = "currentColor",
    width: n$1 = 16,
    height: s = 16,
    strokeWidth: e = 1,
    className: a = "",
    children: o,
    enableVwConversion: i = true,
    ...p
  }, u) => {
    const k = {
      "--icon-width": n$1,
      "--icon-height": s
    }, { style: w, ...y } = p;
    return createElement(
      "svg",
      {
        ref: u,
        ...n("ArrowSquareUpRight"),
        viewBox: "0 0 16 16",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: n$1,
        height: s,
        strokeWidth: e,
        style: { ...k, ...w, color: r },
        className: i ? `nitro-icon-responsive-size ${a}` : a,
        ...y
      },
      [
        createElement("path", { d: "M2.5 3L2.5 13C2.5 13.2761 2.72386 13.5 3 13.5H13C13.2761 13.5 13.5 13.2761 13.5 13V3C13.5 2.72386 13.2761 2.5 13 2.5H3C2.72386 2.5 2.5 2.72386 2.5 3Z", stroke: r, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: e, key: "path-0" }),
        createElement("path", { d: "M6.75 6.25H9.75V9.25", stroke: r, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: e, key: "path-1" }),
        createElement("path", { d: "M6.25 9.75L9.75 6.25", stroke: r, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: e, key: "path-2" }),
        ...Array.isArray(o) ? o : [o]
      ]
    );
  }
);
d.displayName = "ArrowSquareUpRight";

export { d as default };
