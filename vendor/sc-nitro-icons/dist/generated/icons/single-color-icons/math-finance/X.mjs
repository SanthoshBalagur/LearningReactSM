import { forwardRef as l, createElement as r } from "react";
import m from "../../../../defaultAttributes.mjs";
const k = l(
  ({
    color: e = "currentColor",
    width: n = 16,
    height: s = 16,
    strokeWidth: t = 1,
    className: i = "",
    children: o,
    enableVwConversion: a = !0,
    ...p
  }, u) => {
    const y = {
      "--icon-width": n,
      "--icon-height": s
    }, { style: c, ...f } = p;
    return r(
      "svg",
      {
        ref: u,
        ...m("X"),
        viewBox: "0 0 16 16",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: n,
        height: s,
        strokeWidth: t,
        style: { ...y, ...c, color: e },
        className: a ? `nitro-icon-responsive-size ${i}` : i,
        ...f
      },
      [
        r("path", { d: "M12.5 3.5L3.5 12.5", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: t, key: "path-0" }),
        r("path", { d: "M12.5 12.5L3.5 3.5", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: t, key: "path-1" }),
        ...Array.isArray(o) ? o : [o]
      ]
    );
  }
);
k.displayName = "X";
export {
  k as default
};
