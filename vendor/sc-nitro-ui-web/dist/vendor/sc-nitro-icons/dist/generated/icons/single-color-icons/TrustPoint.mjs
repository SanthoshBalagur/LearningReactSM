import { forwardRef, createElement } from 'react';
import n from '../../../defaultAttributes.mjs';

const y = forwardRef(
  ({
    color: e = "currentColor",
    width: o = 19,
    height: r = 19,
    className: s = "",
    children: t,
    enableVwConversion: n$1 = true,
    ...l
  }, a) => {
    const u = {
      "--icon-width": o,
      "--icon-height": r
    }, { style: p, ...f } = l;
    return createElement(
      "svg",
      {
        ref: a,
        ...n("TrustPoint"),
        viewBox: "0 0 19 19",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: o,
        height: r,
        style: { ...u, ...p, color: e },
        className: n$1 ? `nitro-icon-responsive-size ${s}` : s,
        ...f
      },
      [
        createElement("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M6.71132 17C8.32741 16.9997 9.47727 16.4684 10.5989 15.7068L19 9.99991L10.5989 4.29335C9.46629 3.53264 8.27771 3 6.71132 3C3.00485 3 6 6.13393 6 10C6 13.866 3.00485 17.0008 6.71132 17Z", fill: e, key: "path-0" }),
        ...Array.isArray(t) ? t : [t]
      ]
    );
  }
);
y.displayName = "TrustPoint";

export { y as default };
