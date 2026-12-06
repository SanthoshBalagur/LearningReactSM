import { forwardRef as y, createElement as t } from "react";
import c from "../../../../defaultAttributes.mjs";
const n = y(
  ({
    width: i = 46,
    height: l = 31,
    className: a = "",
    children: e,
    enableVwConversion: r = !0,
    ...h
  }, p) => {
    const L = {
      "--icon-width": i,
      "--icon-height": l
    }, { style: o, ...s } = h;
    return t(
      "svg",
      {
        ref: p,
        ...c("ChinaRectangle"),
        viewBox: "0 0 46 31",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: i,
        height: l,
        style: { ...L, ...o },
        className: r ? `nitro-icon-responsive-size ${a}` : a,
        ...s
      },
      [
        t("g", { clipPath: "url(#clip0_374_30440)", key: "g-0" }, t("path", { d: "M41.25 0.25H4.25C2.04086 0.25 0.25 2.04086 0.25 4.25V26.25C0.25 28.4591 2.04086 30.25 4.25 30.25H41.25C43.4591 30.25 45.25 28.4591 45.25 26.25V4.25C45.25 2.04086 43.4591 0.25 41.25 0.25Z", fill: "#DE2910", key: "path-0" }), t("path", { d: "M7.7496 3.25L10.3946 11.39L3.4696 6.36H12.0296L5.1046 11.39L7.7496 3.25Z", fill: "#FFDE00", key: "path-1" }), t("path", { d: "M15.835 1.86993L15.585 4.70993L14.115 2.26493L16.74 3.37993L13.96 4.01993L15.835 1.86993Z", fill: "#FFDE00", key: "path-2" }), t("path", { d: "M19.3246 5.20484L17.9896 7.72484L17.5846 4.89984L19.5696 6.94984L16.7596 6.45984L19.3246 5.20484Z", fill: "#FFDE00", key: "path-3" }), t("path", { d: "M19.6599 10.235L17.4149 11.995L18.1999 9.25L19.1799 11.93L16.8149 10.335L19.6599 10.235Z", fill: "#FFDE00", key: "path-4" }), t("path", { d: "M15.78 12.3449L15.65 15.1949L14.08 12.8099L16.75 13.8149L14 14.5699L15.78 12.3449Z", fill: "#FFDE00", key: "path-5" })),
        t("rect", { x: 0.25, y: 0.25, width: 45, height: 30, rx: 4, stroke: "#EEEEEE", strokeWidth: 0.5, key: "rect-1" }),
        t("defs", { key: "defs-2" }, t("clipPath", { id: "clip0_374_30440", key: "clipPath-0" }, t("rect", { x: 0.25, y: 0.25, width: 45, height: 30, rx: 4, fill: "white", key: "rect-0" }))),
        ...Array.isArray(e) ? e : [e]
      ]
    );
  }
);
n.displayName = "ChinaRectangle";
export {
  n as default
};
