import { forwardRef, createElement } from 'react';
import n from '../../../../defaultAttributes.mjs';

const m = forwardRef(
  ({
    color: e = "currentColor",
    width: n$1 = 16,
    height: s = 16,
    strokeWidth: t = 1,
    className: i = "",
    children: o,
    enableVwConversion: a = true,
    ...p
  }, y) => {
    const u = {
      "--icon-width": n$1,
      "--icon-height": s
    }, { style: C, ...c } = p;
    return createElement(
      "svg",
      {
        ref: y,
        ...n("Eye"),
        viewBox: "0 0 16 16",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: n$1,
        height: s,
        strokeWidth: t,
        style: { ...u, ...C, color: e },
        className: a ? `nitro-icon-responsive-size ${i}` : i,
        ...c
      },
      [
        createElement("path", { d: "M8 3.49951C3 3.49951 1 8 1 8C1 8 3 12.4995 8 12.4995C13 12.4995 15 8 15 8C15 8 13 3.49951 8 3.49951Z", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: t, key: "path-0" }),
        createElement("path", { d: "M8 10.5C9.38071 10.5 10.5 9.38071 10.5 8C10.5 6.61929 9.38071 5.5 8 5.5C6.61929 5.5 5.5 6.61929 5.5 8C5.5 9.38071 6.61929 10.5 8 10.5Z", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: t, key: "path-1" }),
        ...Array.isArray(o) ? o : [o]
      ]
    );
  }
);
m.displayName = "Eye";

export { m as default };
