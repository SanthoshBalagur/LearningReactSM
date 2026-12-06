import { forwardRef, createElement } from 'react';
import n from '../../../defaultAttributes.mjs';

const f = forwardRef(
  ({
    width: t = 64,
    height: r = 64,
    className: l = "",
    children: e,
    enableVwConversion: i = true,
    ...a
  }, n$1) => {
    const s = {
      "--icon-width": t,
      "--icon-height": r
    }, { style: p, ...C } = a;
    return createElement(
      "svg",
      {
        ref: n$1,
        ...n("HeroSearch"),
        viewBox: "0 0 64 64",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: t,
        height: r,
        style: { ...s, ...p },
        className: i ? `nitro-icon-responsive-size ${l}` : l,
        ...C
      },
      [
        createElement("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M31.5 43C38.9558 43 45 36.9558 45 29.5C45 22.0442 38.9558 16 31.5 16C24.0442 16 18 22.0442 18 29.5C18 36.9558 24.0442 43 31.5 43ZM31.5 49C42.2696 49 51 40.2696 51 29.5C51 18.7304 42.2696 10 31.5 10C20.7304 10 12 18.7304 12 29.5C12 40.2696 20.7304 49 31.5 49Z", fill: "#0F7AED", key: "path-0" }),
        createElement("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M40.6578 43.0246C41.9047 41.9335 43.8 42.0599 44.891 43.3068L49.9154 49.049C51.0065 50.2959 50.8801 52.1912 49.6332 53.2822C48.3863 54.3733 46.491 54.2469 45.4 53L40.3756 47.2578C39.2845 46.0109 39.4109 44.1156 40.6578 43.0246Z", fill: "#0F7AED", key: "path-1" }),
        ...Array.isArray(e) ? e : [e]
      ]
    );
  }
);
f.displayName = "HeroSearch";

export { f as default };
