import { forwardRef as c, createElement as t } from "react";
import f from "../../../../../defaultAttributes.mjs";
const l = c(
  ({
    color: e = "currentColor",
    width: n = 24,
    height: s = 24,
    strokeWidth: o = 1.5,
    className: i = "",
    children: r,
    enableVwConversion: a = !0,
    ...p
  }, y) => {
    const u = {
      "--icon-width": n,
      "--icon-height": s
    }, { style: C, ...d } = p;
    return t(
      "svg",
      {
        ref: y,
        ...f("ModernEye"),
        viewBox: "0 0 24 24",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: n,
        height: s,
        strokeWidth: o,
        style: { ...u, ...C, color: e },
        className: a ? `nitro-icon-responsive-size ${i}` : i,
        ...d
      },
      [
        t("path", { d: "M12 5.24927C4.5 5.24927 1.5 12 1.5 12C1.5 12 4.5 18.7493 12 18.7493C19.5 18.7493 22.5 12 22.5 12C22.5 12 19.5 5.24927 12 5.24927Z", stroke: e, strokeWidth: o, strokeLinecap: "round", strokeLinejoin: "round", key: "path-0" }),
        t("path", { d: "M12 15.75C14.0711 15.75 15.75 14.0711 15.75 12C15.75 9.92893 14.0711 8.25 12 8.25C9.92893 8.25 8.25 9.92893 8.25 12C8.25 14.0711 9.92893 15.75 12 15.75Z", stroke: e, strokeWidth: o, strokeLinecap: "round", strokeLinejoin: "round", key: "path-1" }),
        ...Array.isArray(r) ? r : [r]
      ]
    );
  }
);
l.displayName = "ModernEye";
export {
  l as default
};
