import { compositeColors } from "./composite-colors.util.ts";
import { getContrastRatio } from "./get-contrast-ratio.util.ts";
import { parseColor } from "./parse-color.util.ts";

import type { ParsedColorInterface } from "../interface/parsed-color.interface.ts";
import type { ThemeInterface } from "../interface/theme.interface.ts";

const highlightShareStep = 0.05;
const lighterHighlightShares = [4, 3, 2, 1].map((step) => step * highlightShareStep);
const darkerHighlightShare = 0.35;
const maxChannel = 255;
const Black: ParsedColorInterface = { red: 0, green: 0, blue: 0, alpha: 1 };

const moveChannel = (tint: number, step: number): number =>
  Math.min(Math.max(Math.round(tint + step), 0), maxChannel);

export const getHighlightedMarkTint = (
  markTint: string,
  { background, surface }: Pick<ThemeInterface["colors"], "background" | "surface">,
): string => {
  const page = parseColor(background) ?? Black;
  const cell = compositeColors(parseColor(surface.raised) ?? page, page);
  const highlight = compositeColors(parseColor(surface.subtle) ?? page, page);
  const tint = parseColor(markTint) ?? cell;
  const highlightContrast = getContrastRatio(highlight, Black);

  const getMovedTint = (share: number): ParsedColorInterface => ({
    red: moveChannel(tint.red, (highlight.red - cell.red) * share),
    green: moveChannel(tint.green, (highlight.green - cell.green) * share),
    blue: moveChannel(tint.blue, (highlight.blue - cell.blue) * share),
    alpha: 1,
  });

  const { red, green, blue } =
    highlightContrast > getContrastRatio(cell, Black)
      ? (lighterHighlightShares
          .map(getMovedTint)
          .find((color) => getContrastRatio(color, Black) <= highlightContrast) ?? tint)
      : getMovedTint(darkerHighlightShare);

  return `rgb(${red}, ${green}, ${blue})`;
};
