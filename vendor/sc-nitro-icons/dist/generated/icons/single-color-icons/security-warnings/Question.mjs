import { forwardRef as l, createElement as t } from "react";
import k from "../../../../defaultAttributes.mjs";
const m = l(
  ({
    color: e = "currentColor",
    width: n = 16,
    height: s = 16,
    strokeWidth: o = 1.03125,
    className: i = "",
    children: r,
    enableVwConversion: a = !0,
    ...C
  }, p) => {
    const u = {
      "--icon-width": n,
      "--icon-height": s
    }, { style: y, ...f } = C;
    return t(
      "svg",
      {
        ref: p,
        ...k("Question"),
        viewBox: "0 0 16 16",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: n,
        height: s,
        strokeWidth: o,
        style: { ...u, ...y, color: e },
        className: a ? `nitro-icon-responsive-size ${i}` : i,
        ...f
      },
      [
        t("path", { d: "M8 14.1875C11.4173 14.1875 14.1875 11.4173 14.1875 8C14.1875 4.58274 11.4173 1.8125 8 1.8125C4.58274 1.8125 1.8125 4.58274 1.8125 8C1.8125 11.4173 4.58274 14.1875 8 14.1875Z", stroke: e, strokeWidth: o, strokeLinecap: "round", strokeLinejoin: "round", key: "path-0" }),
        t("path", { d: "M8 9.54688V9.03125C8.40792 9.03125 8.80669 8.91029 9.14586 8.68366C9.48504 8.45703 9.7494 8.13491 9.9055 7.75804C10.0616 7.38116 10.1025 6.96646 10.0229 6.56638C9.94329 6.16629 9.74685 5.79879 9.45841 5.51034C9.16996 5.2219 8.80246 5.02546 8.40237 4.94588C8.00229 4.8663 7.58759 4.90714 7.21072 5.06325C6.83384 5.21936 6.51172 5.48371 6.28509 5.82289C6.05846 6.16206 5.9375 6.56083 5.9375 6.96875", stroke: e, strokeWidth: o, strokeLinecap: "round", strokeLinejoin: "round", key: "path-1" }),
        t("path", { d: "M8 12.3828C8.42716 12.3828 8.77344 12.0365 8.77344 11.6094C8.77344 11.1822 8.42716 10.8359 8 10.8359C7.57284 10.8359 7.22656 11.1822 7.22656 11.6094C7.22656 12.0365 7.57284 12.3828 8 12.3828Z", fill: e, key: "path-2" }),
        ...Array.isArray(r) ? r : [r]
      ]
    );
  }
);
m.displayName = "Question";
export {
  m as default
};
