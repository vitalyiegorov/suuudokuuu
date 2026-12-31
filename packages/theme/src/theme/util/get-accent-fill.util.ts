import { getContrastRatio } from "./get-contrast-ratio.util.ts";
import { parseColor } from "./parse-color.util.ts";

import type { AccentFillInterface } from "../interface/accent-fill.interface.ts";
import type { ParsedColorInterface } from "../interface/parsed-color.interface.ts";

const Black: ParsedColorInterface = { red: 0, green: 0, blue: 0, alpha: 1 };
const White: ParsedColorInterface = { red: 255, green: 255, blue: 255, alpha: 1 };

export const getAccentFill = (accentColor: string): AccentFillInterface => {
  const accent = parseColor(accentColor) ?? Black;
  const isBlackReadable = getContrastRatio(Black, accent) >= getContrastRatio(White, accent);

  return {
    background: `rgb(${accent.red}, ${accent.green}, ${accent.blue})`,
    text: isBlackReadable ? "#000000" : "#ffffff",
  };
};
