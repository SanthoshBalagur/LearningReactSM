import { forwardRef as h, createElement as t } from "react";
import y from "../../../../defaultAttributes.mjs";
const f = h(
  ({
    width: i = 37,
    height: r = 25,
    className: a = "",
    children: e,
    enableVwConversion: l = !0,
    ...o
  }, s) => {
    const p = {
      "--icon-width": i,
      "--icon-height": r
    }, { style: c, ...n } = o;
    return t(
      "svg",
      {
        ref: s,
        ...y("JapanRectangle"),
        viewBox: "0 0 37 25",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: i,
        height: r,
        style: { ...p, ...c },
        className: l ? `nitro-icon-responsive-size ${a}` : a,
        ...n
      },
      [
        t("g", { clipPath: "url(#clip0_33413_6665)", key: "g-0" }, t("path", { d: "M36.25 0.25H0.25V24.25H36.25V0.25Z", fill: "white", key: "path-0" }), t("path", { d: "M18.25 19.45C22.2265 19.45 25.45 16.2265 25.45 12.25C25.45 8.2736 22.2265 5.05005 18.25 5.05005C14.2736 5.05005 11.05 8.2736 11.05 12.25C11.05 16.2265 14.2736 19.45 18.25 19.45Z", fill: "#C8102E", key: "path-1" })),
        t("rect", { x: 0.25, y: 0.25, width: 36, height: 24, rx: 4, stroke: "#E5E5E5", strokeWidth: 0.5, key: "rect-1" }),
        t("defs", { key: "defs-2" }, t("clipPath", { id: "clip0_33413_6665", key: "clipPath-0" }, t("rect", { x: 0.25, y: 0.25, width: 36, height: 24, rx: 4, fill: "white", key: "rect-0" }))),
        ...Array.isArray(e) ? e : [e]
      ]
    );
  }
);
f.displayName = "JapanRectangle";
export {
  f as default
};
