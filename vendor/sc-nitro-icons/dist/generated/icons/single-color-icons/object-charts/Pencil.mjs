import { forwardRef as k, createElement as n } from "react";
import l from "../../../../defaultAttributes.mjs";
const y = k(
  ({
    color: e = "currentColor",
    width: r = 16,
    height: s = 16,
    strokeWidth: t = 1,
    className: i = "",
    children: o,
    enableVwConversion: a = !0,
    ...p
  }, u) => {
    const C = {
      "--icon-width": r,
      "--icon-height": s
    }, { style: L, ...c } = p;
    return n(
      "svg",
      {
        ref: u,
        ...l("Pencil"),
        viewBox: "0 0 16 16",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: r,
        height: s,
        strokeWidth: t,
        style: { ...C, ...L, color: e },
        className: a ? `nitro-icon-responsive-size ${i}` : i,
        ...c
      },
      [
        n("path", { d: "M5.79289 13.5H3C2.86739 13.5 2.74021 13.4473 2.64645 13.3535C2.55268 13.2598 2.5 13.1326 2.5 13V10.2071C2.5 10.1414 2.51293 10.0764 2.53806 10.0158C2.56319 9.95509 2.60002 9.89997 2.64645 9.85354L10.1464 2.35354C10.2402 2.25977 10.3674 2.20709 10.5 2.20709C10.6326 2.20709 10.7598 2.25977 10.8536 2.35354L13.6464 5.14643C13.7402 5.2402 13.7929 5.36738 13.7929 5.49999C13.7929 5.63259 13.7402 5.75977 13.6464 5.85354L6.14645 13.3535C6.10002 13.4 6.0449 13.4368 5.98424 13.4619C5.92357 13.4871 5.85855 13.5 5.79289 13.5Z", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: t, key: "path-0" }),
        n("path", { d: "M8.5 4L12 7.5", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: t, key: "path-1" }),
        n("path", { d: "M5.96805 13.4681L2.5318 10.0318", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: t, key: "path-2" }),
        ...Array.isArray(o) ? o : [o]
      ]
    );
  }
);
y.displayName = "Pencil";
export {
  y as default
};
