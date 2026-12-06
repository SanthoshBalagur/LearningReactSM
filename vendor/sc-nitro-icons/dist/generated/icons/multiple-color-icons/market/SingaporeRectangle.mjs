import { forwardRef as s, createElement as t } from "react";
import c from "../../../../defaultAttributes.mjs";
const f = s(
  ({
    width: L = 46,
    height: i = 31,
    className: l = "",
    children: e,
    enableVwConversion: a = !0,
    ...h
  }, p) => {
    const r = {
      "--icon-width": L,
      "--icon-height": i
    }, { style: o, ...y } = h;
    return t(
      "svg",
      {
        ref: p,
        ...c("SingaporeRectangle"),
        viewBox: "0 0 46 31",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: L,
        height: i,
        style: { ...r, ...o },
        className: a ? `nitro-icon-responsive-size ${l}` : l,
        ...y
      },
      [
        t("g", { clipPath: "url(#clip0_374_30319)", key: "g-0" }, t("path", { d: "M45.25 0.25H0.25V30.25H45.25V0.25Z", fill: "#ED2939", key: "path-0" }), t("path", { d: "M45.25 15.25H0.25V30.25H45.25V15.25Z", fill: "white", key: "path-1" }), t("path", { d: "M10.0437 2.10938C10.6964 2.10938 11.3229 2.22096 11.906 2.4248C9.06433 2.54024 6.79565 4.87999 6.79565 7.75C6.79572 10.6199 9.06438 12.9588 11.906 13.0742C11.3228 13.2781 10.6965 13.3906 10.0437 13.3906C6.92808 13.3906 4.40308 10.8656 4.40308 7.75C4.40308 4.63438 6.92808 2.10938 10.0437 2.10938Z", fill: "white", key: "path-2" }), t("path", { d: "M10.7416 7.88657L9.97494 7.29907L9.20931 7.88761L9.5041 6.9397L8.73535 6.35428L9.68431 6.35637L9.97494 5.40741L10.2666 6.35637L11.2156 6.35428L10.4468 6.93865L10.7416 7.88657Z", fill: "white", key: "path-3" }), t("path", { d: "M16.7541 7.88657L15.9874 7.29907L15.2218 7.88761L15.5166 6.9397L14.7478 6.35532L15.6968 6.3574L15.9874 5.40845L16.2791 6.3574L17.228 6.35532L16.4593 6.9397L16.7541 7.88657Z", fill: "white", key: "path-4" }), t("path", { d: "M13.7512 5.65519L12.9846 5.06769L12.219 5.65623L12.5137 4.70831L11.745 4.12394L12.694 4.12602L12.9846 3.17706L13.2762 4.12602L14.2252 4.12394L13.4565 4.70831L13.7512 5.65519Z", fill: "white", key: "path-5" }), t("path", { d: "M11.8666 11.4562L11.0999 10.8687L10.3343 11.4573L10.6291 10.5093L9.86035 9.92496L10.8093 9.92705L11.0999 8.97809L11.3916 9.92705L12.3406 9.92496L11.5718 10.5093L11.8666 11.4562Z", fill: "white", key: "path-6" }), t("path", { d: "M15.629 11.4562L14.8624 10.8687L14.0968 11.4573L14.3916 10.5093L13.6228 9.92496L14.5718 9.92705L14.8624 8.97809L15.1541 9.92705L16.103 9.92496L15.3343 10.5093L15.629 11.4562Z", fill: "white", key: "path-7" })),
        t("rect", { x: 0.25, y: 0.25, width: 45, height: 30, rx: 4, stroke: "#EEEEEE", strokeWidth: 0.5, key: "rect-1" }),
        t("defs", { key: "defs-2" }, t("clipPath", { id: "clip0_374_30319", key: "clipPath-0" }, t("rect", { x: 0.25, y: 0.25, width: 45, height: 30, rx: 4, fill: "white", key: "rect-0" }))),
        ...Array.isArray(e) ? e : [e]
      ]
    );
  }
);
f.displayName = "SingaporeRectangle";
export {
  f as default
};
