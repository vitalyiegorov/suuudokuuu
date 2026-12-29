const liveRegion = document.createElement("div");
liveRegion.setAttribute("aria-live", "polite");
Object.assign(liveRegion.style, {
  clipPath: "inset(50%)",
  height: "1px",
  overflow: "hidden",
  position: "absolute",
  whiteSpace: "nowrap",
  width: "1px",
});
document.body.append(liveRegion);

export const announce = (message: string): void => {
  const line = document.createElement("div");
  line.textContent = message;
  liveRegion.replaceChildren(line);
};
