import { forwardRef as y, createElement as e } from "react";
import h from "../../../../defaultAttributes.mjs";
const g = y(
  ({
    width: i = 46,
    height: r = 31,
    className: a = "",
    children: t,
    enableVwConversion: o = !0,
    ...l
  }, c) => {
    const n = {
      "--icon-width": i,
      "--icon-height": r
    }, { style: s, ...p } = l;
    return e(
      "svg",
      {
        ref: c,
        ...h("VietnamRectangle"),
        viewBox: "0 0 46 31",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: i,
        height: r,
        style: { ...n, ...s },
        className: o ? `nitro-icon-responsive-size ${a}` : a,
        ...p
      },
      [
        e("g", { id: "Country=Vietnam, Shape=Rectangle", key: "g-0" }, e("g", { clipPath: "url(#clip0_374_30980)", key: "g-0" }, e("path", { id: "Vector", d: "M45.25 0.25H0.25V30.25H45.25V0.25Z", fill: "#DA251D", key: "path-0" }), e("path", { id: "Vector_2", d: "M22.7501 6.25L17.4551 22.525L31.3151 12.475H14.1851L28.0451 22.525L22.7501 6.25Z", fill: "#FFFF00", key: "path-1" })), e("rect", { x: 0.25, y: 0.25, width: 45, height: 30, rx: 4, stroke: "#EEEEEE", strokeWidth: 0.5, key: "rect-1" })),
        e("defs", { key: "defs-1" }, e("clipPath", { id: "clip0_374_30980", key: "clipPath-0" }, e("rect", { x: 0.25, y: 0.25, width: 45, height: 30, rx: 4, fill: "white", key: "rect-0" }))),
        ...Array.isArray(t) ? t : [t]
      ]
    );
  }
);
g.displayName = "VietnamRectangle";
export {
  g as default
};
