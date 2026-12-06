import { forwardRef as f, createElement as r } from "react";
import m from "../../../../defaultAttributes.mjs";
const k = f(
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
    const l = {
      "--icon-width": n,
      "--icon-height": s
    }, { style: y, ...c } = p;
    return r(
      "svg",
      {
        ref: u,
        ...m("Plus"),
        viewBox: "0 0 16 16",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: n,
        height: s,
        strokeWidth: t,
        style: { ...l, ...y, color: e },
        className: a ? `nitro-icon-responsive-size ${i}` : i,
        ...c
      },
      [
        r("path", { d: "M2.5 8H13.5", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: t, key: "path-0" }),
        r("path", { d: "M8 2.5V13.5", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: t, key: "path-1" }),
        ...Array.isArray(o) ? o : [o]
      ]
    );
  }
);
k.displayName = "Plus";
export {
  k as default
};
