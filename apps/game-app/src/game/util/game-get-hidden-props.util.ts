const hiddenProps = {
  accessibilityElementsHidden: true,
  "aria-hidden": true,
  importantForAccessibility: "no-hide-descendants",
  inert: true,
} as const;

export const gameGetHiddenProps = (isHidden: boolean) => ({
  collapsable: false,
  ...(isHidden && hiddenProps),
});
