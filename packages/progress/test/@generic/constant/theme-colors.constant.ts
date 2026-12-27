import type { ThemeColorsSchema } from "../../../src/custom-theme/schema/theme-colors.schema.ts";

const white = "#ffffff";

export const themeColors: typeof ThemeColorsSchema.Type = {
  background: white,
  ink: white,
  inkText: white,
  overlayLight: white,
  overlayDark: white,
  danger: white,
  dangerText: white,
  accent: white,
  text: { primary: white, hint: white },
  board: {
    selected: white,
    selectedText: white,
    sameValue: white,
    sameValueText: white,
    error: white,
    filled: white,
    emptyText: white,
  },
  candidate: {
    text: white,
    textSelected: white,
    fill: white,
    fillSelected: white,
    borderSelected: white,
  },
  numpad: { track: white, trackFilled: white, trackFilledText: white, text: white },
  surface: {
    raised: white,
    raisedText: white,
    subtle: white,
    subtleText: white,
    subtleHint: white,
    group: white,
    border: white,
  },
};
