import { forwardRef as y, createElement as t } from "react";
import k from "../../../../defaultAttributes.mjs";
const s = y(
  ({
    width: l = 37,
    height: a = 25,
    className: i = "",
    children: e,
    enableVwConversion: L = !0,
    ...h
  }, p) => {
    const r = {
      "--icon-width": l,
      "--icon-height": a
    }, { style: c, ...o } = h;
    return t(
      "svg",
      {
        ref: p,
        ...k("UKRectangle"),
        viewBox: "0 0 37 25",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: l,
        height: a,
        style: { ...r, ...c },
        className: L ? `nitro-icon-responsive-size ${i}` : i,
        ...o
      },
      [
        t("g", { clipPath: "url(#clip0_33413_25464)", key: "g-0" }, t("path", { d: "M0.25 0.25V24.25H36.25V0.25H0.25Z", fill: "#012169", key: "path-0" }), t("path", { d: "M0.25 0.25L36.25 24.25L0.25 0.25ZM36.25 0.25L0.25 24.25L36.25 0.25Z", fill: "black", key: "path-1" }), t("path", { d: "M35.4458 26.3979L18.2498 14.9339L1.0538 26.3979L-0.554199 22.1019L14.2238 12.2499L-0.554199 2.39793L1.0538 -1.89807L18.2498 9.56593L35.4458 -1.89807L37.0538 2.39793L22.2758 12.2499L37.0538 22.1019L35.4458 26.3979Z", fill: "white", key: "path-2" }), t("path", { d: "M0.25 0.25L36.25 24.25L0.25 0.25ZM36.25 0.25L0.25 24.25L36.25 0.25Z", fill: "black", key: "path-3" }), t("path", { d: "M35.7129 25.6816L18.2499 14.0376L0.786891 25.6816L-0.287109 22.8176L15.5679 12.2496L-0.287109 1.68163L0.786891 -1.18237L18.2499 10.4616L35.7129 -1.18237L36.7869 1.68163L20.9319 12.2496L36.7869 22.8176L35.7129 25.6816Z", fill: "#C8102E", key: "path-4" }), t("path", { d: "M18.25 0.25V24.25V0.25ZM0.25 12.25H36.25H0.25Z", fill: "black", key: "path-5" }), t("path", { d: "M21.25 24.25H15.25V16.25H0.25V8.25H15.25V0.25H21.25V8.25H36.25V16.25H21.25V24.25Z", fill: "white", key: "path-6" }), t("path", { d: "M18.25 0.25V24.25V0.25ZM0.25 12.25H36.25H0.25Z", fill: "black", key: "path-7" }), t("path", { d: "M20.05 24.25H16.45V14.65H0.25V9.85H16.45V0.25H20.05V9.85H36.25V14.65H20.05V24.25Z", fill: "#C8102E", key: "path-8" })),
        t("rect", { x: 0.25, y: 0.25, width: 36, height: 24, rx: 4, stroke: "#E5E5E5", strokeWidth: 0.5, key: "rect-1" }),
        t("defs", { key: "defs-2" }, t("clipPath", { id: "clip0_33413_25464", key: "clipPath-0" }, t("rect", { x: 0.25, y: 0.25, width: 36, height: 24, rx: 4, fill: "white", key: "rect-0" }))),
        ...Array.isArray(e) ? e : [e]
      ]
    );
  }
);
s.displayName = "UKRectangle";
export {
  s as default
};
