import { forwardRef as L, createElement as t } from "react";
import C from "../../../../defaultAttributes.mjs";
const h = L(
  ({
    color: e = "currentColor",
    width: o = 16,
    height: s = 16,
    strokeWidth: r = 1,
    className: a = "",
    children: n,
    enableVwConversion: i = !0,
    ...p
  }, u) => {
    const k = {
      "--icon-width": o,
      "--icon-height": s
    }, { style: d, ...y } = p;
    return t(
      "svg",
      {
        ref: u,
        ...C("Trash"),
        viewBox: "0 0 16 16",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: o,
        height: s,
        strokeWidth: r,
        style: { ...k, ...d, color: e },
        className: i ? `nitro-icon-responsive-size ${a}` : a,
        ...y
      },
      [
        t("path", { d: "M13.4998 3.5L2.49976 3.50001", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: r, key: "path-0" }),
        t("path", { d: "M6.5 6.5V10.5", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: r, key: "path-1" }),
        t("path", { d: "M9.5 6.5V10.5", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: r, key: "path-2" }),
        t("path", { d: "M12.4998 3.5V13C12.4998 13.1326 12.4471 13.2598 12.3533 13.3536C12.2595 13.4473 12.1324 13.5 11.9998 13.5H3.99976C3.86715 13.5 3.73997 13.4473 3.6462 13.3536C3.55243 13.2598 3.49976 13.1326 3.49976 13V3.5", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: r, key: "path-3" }),
        t("path", { d: "M10.5 3.5V2.5C10.5 2.23478 10.3946 1.98043 10.2071 1.79289C10.0196 1.60536 9.76522 1.5 9.5 1.5H6.5C6.23478 1.5 5.98043 1.60536 5.79289 1.79289C5.60536 1.98043 5.5 2.23478 5.5 2.5V3.5", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: r, key: "path-4" }),
        ...Array.isArray(n) ? n : [n]
      ]
    );
  }
);
h.displayName = "Trash";
export {
  h as default
};
