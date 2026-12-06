const i = `
.nitro-icon-responsive-size {
  width: calc(var(--icon-width) * 1px);
  height: calc(var(--icon-height) * 1px);
}

@media (max-width: 402px) {
  .nitro-icon-responsive-size {
    width: calc(var(--icon-width) / 402 * 100vw);
    height: calc(var(--icon-height) / 402 * 100vw);
  }
}
`;
if (typeof document < "u" && !document.getElementById("nitro-icons-responsive")) {
  const e = document.createElement("style");
  e.id = "nitro-icons-responsive", e.textContent = i, document.head.appendChild(e);
}
const n = (t) => ({
  xmlns: "http://www.w3.org/2000/svg",
  preserveAspectRatio: "xMidYMid meet",
  shapeRendering: "geometricPrecision",
  textRendering: "geometricPrecision",
  imageRendering: "crisp-edges",
  "aria-label": t
});
export {
  n as default
};
