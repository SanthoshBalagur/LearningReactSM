import { forwardRef as m, createElement as e } from "react";
import y from "../../../../defaultAttributes.mjs";
const f = m(
  ({
    width: t = 241,
    height: o = 240,
    className: l = "",
    children: r,
    enableVwConversion: i = !0,
    ...a
  }, s) => {
    const c = {
      "--icon-width": t,
      "--icon-height": o
    }, { style: n, ...C } = a;
    return e(
      "svg",
      {
        ref: s,
        ...y("CommonError"),
        viewBox: "0 0 241 240",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: t,
        height: o,
        style: { ...c, ...n },
        className: i ? `nitro-icon-responsive-size ${l}` : l,
        ...C
      },
      [
        e("mask", { id: "mask0_1913_43560", style: { maskType: "alpha" }, maskUnits: "userSpaceOnUse", x: 38, y: 38, width: 165, height: 165, key: "mask-0" }, e("circle", { cx: 120.515, cy: 120.289, r: 82.2801, transform: "rotate(1.02892 120.515 120.289)", fill: "#D9D9D9", key: "circle-0" })),
        e("g", { mask: "url(#mask0_1913_43560)", key: "g-1" }, e("g", { style: { mixBlendMode: "darken" }, key: "g-0" }, e("circle", { cx: 120.515, cy: 120.289, r: 82.2801, transform: "rotate(1.02892 120.515 120.289)", fill: "#0B56A8", key: "circle-0" })), e("circle", { cx: 120.515, cy: 120.289, r: 67.9874, transform: "rotate(1.02892 120.515 120.289)", stroke: "#C3DEFA", strokeWidth: 8.99492, key: "circle-1" })),
        e("path", { d: "M94.5 114C94.5 108.477 98.9772 104 104.5 104L125.5 104C136.546 104 145.5 112.954 145.5 124L145.5 146C145.5 151.523 141.023 156 135.5 156L114.5 156C103.454 156 94.5 147.046 94.5 136L94.5 114Z", fill: "white", key: "path-2" }),
        e("rect", { x: 130.221, y: 115.955, width: 12.6695, height: 6.33476, rx: 3.16738, transform: "rotate(90 130.221 115.955)", fill: "#92E773", key: "rect-3" }),
        e("rect", { x: 116.178, y: 115.955, width: 12.6695, height: 6.33476, rx: 3.16738, transform: "rotate(90 116.178 115.955)", fill: "#92E773", key: "rect-4" }),
        e("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M130.266 141.867C129.366 143.368 127.419 143.855 125.919 142.954C125.919 142.954 125.919 142.954 125.918 142.954C125.914 142.952 125.872 142.928 125.785 142.887C125.693 142.844 125.566 142.789 125.404 142.727C125.079 142.603 124.638 142.46 124.087 142.324C122.985 142.053 121.479 141.822 119.631 141.822C117.782 141.822 116.276 142.053 115.174 142.324C114.623 142.46 114.182 142.603 113.857 142.727C113.695 142.789 113.568 142.844 113.476 142.887C113.389 142.928 113.347 142.952 113.343 142.954C113.342 142.954 113.342 142.954 113.342 142.954C111.842 143.855 109.895 143.368 108.995 141.867C108.095 140.367 108.581 138.42 110.082 137.52C111.558 136.634 114.967 135.485 119.631 135.485C124.294 135.485 127.703 136.634 129.179 137.52C130.68 138.42 131.167 140.367 130.266 141.867Z", fill: "#92E773", key: "path-5" }),
        e("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M112.5 90.0049C112.5 91.4508 112.994 92.4797 113.701 93.4832L119 101L124.299 93.4832C125.005 92.4698 125.5 91.4064 125.5 90.0049C125.5 86.6885 122.59 84 119 84C115.41 84 112.499 86.6885 112.5 90.0049Z", fill: "#92E773", key: "path-6" }),
        ...Array.isArray(r) ? r : [r]
      ]
    );
  }
);
f.displayName = "CommonError";
export {
  f as default
};
