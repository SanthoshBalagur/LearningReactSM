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
    const y = {
      "--icon-width": n$1,
      "--icon-height": s
    }, { style: c, ...f } = p;
    return createElement(
      "svg",
      {
        ref: u,
        ...n("X"),
        viewBox: "0 0 16 16",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: n$1,
        height: s,
        strokeWidth: t,
        style: { ...y, ...c, color: e },
        className: a ? `nitro-icon-responsive-size ${i}` : i,
        ...f
      },
      [
        createElement("path", { d: "M12.5 3.5L3.5 12.5", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: t, key: "path-0" }),
        createElement("path", { d: "M12.5 12.5L3.5 3.5", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: t, key: "path-1" }),
        ...Array.isArray(o) ? o : [o]
      ]
    );
  }
);
k.displayName = "X";

export { k as default };
