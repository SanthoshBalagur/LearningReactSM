import { forwardRef as y, createElement as r } from "react";
import C from "../../../../defaultAttributes.mjs";
const L = y(
  ({
    color: e = "currentColor",
    width: o = 16,
    height: a = 16,
    strokeWidth: n = 1,
    className: s = "",
    children: t,
    enableVwConversion: i = !0,
    ...p
  }, k) => {
    const u = {
      "--icon-width": o,
      "--icon-height": a
    }, { style: d, ...l } = p;
    return r(
      "svg",
      {
        ref: k,
        ...C("CalendarBlank"),
        viewBox: "0 0 16 16",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: o,
        height: a,
        strokeWidth: n,
        style: { ...u, ...d, color: e },
        className: i ? `nitro-icon-responsive-size ${s}` : s,
        ...l
      },
      [
        r("path", { d: "M13 2.5H3C2.72386 2.5 2.5 2.72386 2.5 3V13C2.5 13.2761 2.72386 13.5 3 13.5H13C13.2761 13.5 13.5 13.2761 13.5 13V3C13.5 2.72386 13.2761 2.5 13 2.5Z", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: n, key: "path-0" }),
        r("path", { d: "M11 1.5V3.5", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: n, key: "path-1" }),
        r("path", { d: "M5 1.5V3.5", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: n, key: "path-2" }),
        r("path", { d: "M2.5 5.5H13.5", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: n, key: "path-3" }),
        ...Array.isArray(t) ? t : [t]
      ]
    );
  }
);
L.displayName = "CalendarBlank";
export {
  L as default
};
