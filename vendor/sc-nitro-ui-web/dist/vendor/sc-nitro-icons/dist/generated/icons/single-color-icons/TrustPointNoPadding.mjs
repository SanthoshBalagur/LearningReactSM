import { forwardRef, createElement } from 'react';
import n from '../../../defaultAttributes.mjs';

const g = forwardRef(
  ({
    color: e = "currentColor",
    width: o = 27,
    height: r = 20,
    className: i = "",
    children: t,
    enableVwConversion: s = true,
    ...l
  }, a) => {
    const d = {
      "--icon-width": o,
      "--icon-height": r
    }, { style: u, ...p } = l;
    return createElement(
      "svg",
      {
        ref: a,
        ...n("TrustPointNoPadding"),
        viewBox: "0 0 27 20",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: o,
        height: r,
        style: { ...d, ...u, color: e },
        className: s ? `nitro-icon-responsive-size ${i}` : i,
        ...p
      },
      [
        createElement("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M9.53714 20C11.8337 19.9995 13.4677 19.2406 15.0616 18.1526L27 9.99987L15.0616 1.84764C13.4521 0.760911 11.7631 -1.33205e-06 9.53714 -1.52665e-06C4.27005 -1.98712e-06 8 4.47703 8 10C8 15.5228 4.27004 20.0011 9.53714 20Z", fill: e, key: "path-0" }),
        ...Array.isArray(t) ? t : [t]
      ]
    );
  }
);
g.displayName = "TrustPointNoPadding";

export { g as default };
