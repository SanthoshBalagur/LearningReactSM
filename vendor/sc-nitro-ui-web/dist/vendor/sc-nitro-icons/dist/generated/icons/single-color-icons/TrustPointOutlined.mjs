import { forwardRef, createElement } from 'react';
import n from '../../../defaultAttributes.mjs';

const w = forwardRef(
  ({
    color: e = "currentColor",
    width: r = 24,
    height: o = 19,
    strokeWidth: n$1 = 2,
    className: s = "",
    children: t,
    enableVwConversion: u = true,
    ...a
  }, l) => {
    const p = {
      "--icon-width": r,
      "--icon-height": o
    }, { style: f, ...m } = a;
    return createElement(
      "svg",
      {
        ref: l,
        ...n("TrustPointOutlined"),
        viewBox: "0 0 24 19",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: r,
        height: o,
        strokeWidth: n$1,
        style: { ...p, ...f, color: e },
        className: u ? `nitro-icon-responsive-size ${s}` : s,
        ...m
      },
      [
        createElement("path", { d: "M8.47724 1.5C10.2505 1.50039 11.5068 2.07806 12.8196 2.98531L22.2416 9.50009L12.8238 16.0116C12.8231 16.0121 12.8224 16.0125 12.8217 16.013C11.4942 16.9202 10.1883 17.5 8.47746 17.5C4.40338 17.5 1 13.9756 1 9.5C0.999999 5.02434 4.40352 1.49913 8.47724 1.5Z", stroke: e, strokeWidth: n$1, key: "path-0" }),
        ...Array.isArray(t) ? t : [t]
      ]
    );
  }
);
w.displayName = "TrustPointOutlined";

export { w as default };
