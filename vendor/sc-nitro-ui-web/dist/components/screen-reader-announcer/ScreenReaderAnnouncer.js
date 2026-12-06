import { jsx } from 'react/jsx-runtime';

const ScreenReaderAnnouncer = ({
  message,
  priority = "polite",
  atomic = true,
  className = "sr-only"
}) => {
  if (!message) return null;
  return /* @__PURE__ */ jsx(
    "div",
    {
      "aria-live": priority,
      "aria-atomic": atomic,
      className,
      style: {
        position: "absolute",
        left: "-10000px",
        width: "1px",
        height: "1px",
        overflow: "hidden"
      },
      children: message
    }
  );
};
ScreenReaderAnnouncer.displayName = "ScreenReaderAnnouncer";

export { ScreenReaderAnnouncer };
