import { forwardRef, createElement } from 'react';
import n from '../../../defaultAttributes.mjs';

const m = forwardRef(
  ({
    width: t = 24,
    height: e = 24,
    className: o = "",
    children: r,
    enableVwConversion: s = true,
    ...a
  }, c) => {
    const l = {
      "--icon-width": t,
      "--icon-height": e
    }, { style: n$1, ...u } = a;
    return createElement(
      "svg",
      {
        ref: c,
        ...n("CircularRadio"),
        viewBox: "0 0 24 24",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: t,
        height: e,
        style: { ...l, ...n$1 },
        className: s ? `nitro-icon-responsive-size ${o}` : o,
        ...u
      },
      [
        createElement("circle", { cx: 12, cy: 12, r: 9, stroke: "#B2B2B2", strokeWidth: 2, key: "circle-0" }),
        ...Array.isArray(r) ? r : [r]
      ]
    );
  }
);
m.displayName = "CircularRadio";

export { m as default };
