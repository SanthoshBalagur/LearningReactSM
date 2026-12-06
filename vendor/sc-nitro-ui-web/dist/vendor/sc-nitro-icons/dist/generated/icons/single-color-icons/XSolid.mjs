import { forwardRef, createElement } from 'react';
import n from '../../../defaultAttributes.mjs';

const y = forwardRef(
  ({
    color: o = "currentColor",
    width: e = 16,
    height: r = 16,
    className: i = "",
    children: t,
    enableVwConversion: l = true,
    ...n$1
  }, C) => {
    const a = {
      "--icon-width": e,
      "--icon-height": r
    }, { style: p, ...f } = n$1;
    return createElement(
      "svg",
      {
        ref: C,
        ...n("XSolid"),
        viewBox: "0 0 16 16",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        width: e,
        height: r,
        style: { ...a, ...p, color: o },
        className: l ? `nitro-icon-responsive-size ${i}` : i,
        ...f
      },
      [
        createElement("path", { d: "M8 1C11.866 1 15 4.13401 15 8C15 11.866 11.866 15 8 15C4.13401 15 1 11.866 1 8C1 4.13401 4.13401 1 8 1ZM11.0312 5.00586C10.7384 4.71304 10.2636 4.71301 9.9707 5.00586L8.01074 6.96484L6.05176 5.00586C5.75886 4.71304 5.28408 4.71299 4.99121 5.00586C4.69846 5.29874 4.69843 5.77355 4.99121 6.06641L6.9502 8.02539L4.99121 9.98535C4.69847 10.2782 4.69843 10.753 4.99121 11.0459C5.28406 11.3387 5.75886 11.3387 6.05176 11.0459L8.01074 9.08594L9.9707 11.0459C10.2636 11.3387 10.7384 11.3387 11.0312 11.0459C11.3241 10.753 11.3241 10.2782 11.0312 9.98535L9.07129 8.02539L11.0312 6.06641C11.3241 5.77352 11.3241 5.29875 11.0312 5.00586Z", fill: o, key: "path-0" }),
        ...Array.isArray(t) ? t : [t]
      ]
    );
  }
);
y.displayName = "XSolid";

export { y as default };
