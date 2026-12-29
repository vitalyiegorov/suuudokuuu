import { isDefined } from "@rnw-community/shared";

import { MarkTintsConstant } from "../constant/mark-tints.constant.ts";

import { compositeColors } from "./composite-colors.util.ts";
import { getContrastRatio } from "./get-contrast-ratio.util.ts";
import { parseColor } from "./parse-color.util.ts";

import type { MarkColorsInterface } from "../interface/mark-colors.interface.ts";
import type { ParsedColorInterface } from "../interface/parsed-color.interface.ts";
import type { ThemeInterface } from "../interface/theme.interface.ts";

const Black: ParsedColorInterface = { red: 0, green: 0, blue: 0, alpha: 1 };
const White: ParsedColorInterface = { red: 255, green: 255, blue: 255, alpha: 1 };

export const getMarkTints = (
  { background, surface }: Pick<ThemeInterface["colors"], "background" | "surface">,
  markTints?: MarkColorsInterface,
): MarkColorsInterface => {
  if (isDefined(markTints)) {
    return markTints;
  }

  const page = parseColor(background) ?? Black;
  const cell = compositeColors(parseColor(surface.raised) ?? page, page);
  const highlight = compositeColors(parseColor(surface.subtle) ?? page, page);
  const brightestDarkTint = parseColor(MarkTintsConstant.dark.yellow) ?? Black;

  if (getContrastRatio(cell, Black) > getContrastRatio(cell, White)) {
    return MarkTintsConstant.light;
  }

  return getContrastRatio(highlight, Black) >= getContrastRatio(brightestDarkTint, Black)
    ? MarkTintsConstant.dark
    : MarkTintsConstant.deep;
};
