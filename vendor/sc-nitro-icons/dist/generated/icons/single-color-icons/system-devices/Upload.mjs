import { forwardRef as l, createElement as t } from "react";
import y from "../../../../defaultAttributes.mjs";
const f = l(
  ({
    color: e = "currentColor",
    width: n = 16,
    height: a = 16,
    strokeWidth: o = 1,
    className: s = "",
    children: r,
    enableVwConversion: p = !0,
    ...i
  }, C) => {
    const u = {
      "--icon-width": n,
      "--icon-height": a
    }, { style: d, ...k } = i;
    return t(
      "svg",
      {
        ref: C,
        ...y("Upload"),
        viewBox: "0 0 16 16",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: n,
        height: a,
        strokeWidth: o,
        style: { ...u, ...d, color: e },
        className: p ? `nitro-icon-responsive-size ${s}` : s,
        ...k
      },
      [
        t("path", { d: "M11 8H14C14.1326 8 14.2598 8.05268 14.3536 8.14645C14.4473 8.24021 14.5 8.36739 14.5 8.5V12.5C14.5 12.6326 14.4473 12.7598 14.3536 12.8536C14.2598 12.9473 14.1326 13 14 13H2C1.86739 13 1.74021 12.9473 1.64645 12.8536C1.55268 12.7598 1.5 12.6326 1.5 12.5V8.5C1.5 8.36739 1.55268 8.24021 1.64645 8.14645C1.74021 8.05268 1.86739 8 2 8H5", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: o, key: "path-0" }),
        t("path", { d: "M8 8V1.5", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: o, key: "path-1" }),
        t("path", { d: "M5 4.5L8 1.5L11 4.5", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: o, key: "path-2" }),
        t("path", { d: "M11.75 11.25C12.1642 11.25 12.5 10.9142 12.5 10.5C12.5 10.0858 12.1642 9.75 11.75 9.75C11.3358 9.75 11 10.0858 11 10.5C11 10.9142 11.3358 11.25 11.75 11.25Z", fill: e, key: "path-3" }),
        ...Array.isArray(r) ? r : [r]
      ]
    );
  }
);
f.displayName = "Upload";
export {
  f as default
};
