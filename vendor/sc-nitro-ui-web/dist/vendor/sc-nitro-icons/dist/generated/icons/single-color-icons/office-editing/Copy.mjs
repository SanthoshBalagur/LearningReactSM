import { forwardRef, createElement } from 'react';
import n from '../../../../defaultAttributes.mjs';

const k = forwardRef(
  ({
    color: e = "currentColor",
    width: n$1 = 16,
    height: s = 16,
    strokeWidth: o = 1,
    className: i = "",
    children: t,
    enableVwConversion: p = true,
    ...a
  }, y) => {
    const u = {
      "--icon-width": n$1,
      "--icon-height": s
    }, { style: c, ...f } = a;
    return createElement(
      "svg",
      {
        ref: y,
        ...n("Copy"),
        viewBox: "0 0 16 16",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: n$1,
        height: s,
        strokeWidth: o,
        style: { ...u, ...c, color: e },
        className: p ? `nitro-icon-responsive-size ${i}` : i,
        ...f
      },
      [
        createElement("path", { d: "M10.5 10.4995H13.5V2.49954H5.5V5.49954", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: o, key: "path-0" }),
        createElement("path", { d: "M10.5 5.49963H2.5V13.4996H10.5V5.49963Z", stroke: e, strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: o, key: "path-1" }),
        ...Array.isArray(t) ? t : [t]
      ]
    );
  }
);
k.displayName = "Copy";

export { k as default };
