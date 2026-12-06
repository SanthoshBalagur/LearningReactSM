import { forwardRef, createElement } from 'react';
import n from '../../../../defaultAttributes.mjs';

const g = forwardRef(
  ({
    color: e = "currentColor",
    width: o = 16,
    height: i = 16,
    strokeWidth: t = 1,
    className: a = "",
    children: n$1,
    enableVwConversion: s = true,
    ...p
  }, C) => {
    const l = {
      "--icon-width": o,
      "--icon-height": i
    }, { style: u, ...c } = p;
    return createElement(
      "svg",
      {
        ref: C,
        ...n("WarningCircle"),
        viewBox: "0 0 16 16",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: o,
        height: i,
        strokeWidth: t,
        style: { ...l, ...u, color: e },
        className: s ? `nitro-icon-responsive-size ${a}` : a,
        ...c
      },
      [
        createElement("path", { d: "M8 14C11.3137 14 14 11.3137 14 8C14 4.68629 11.3137 2 8 2C4.68629 2 2 4.68629 2 8C2 11.3137 4.68629 14 8 14Z", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: t, key: "path-0" }),
        createElement("path", { d: "M8 5V8.5", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: t, key: "path-1" }),
        createElement("path", { d: "M8 11.5C8.41421 11.5 8.75 11.1642 8.75 10.75C8.75 10.3358 8.41421 10 8 10C7.58579 10 7.25 10.3358 7.25 10.75C7.25 11.1642 7.58579 11.5 8 11.5Z", fill: e, key: "path-2" }),
        ...Array.isArray(n$1) ? n$1 : [n$1]
      ]
    );
  }
);
g.displayName = "WarningCircle";

export { g as default };
