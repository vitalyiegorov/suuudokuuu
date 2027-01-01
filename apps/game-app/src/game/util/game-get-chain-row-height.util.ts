import {
  CompactMaxFontSizeMultiplierConstant,
  SpacingConstant,
  TextStylesConstant,
} from "@suuudokuuu/theme";

const blockBorderWidth = 1;

export const gameGetChainRowHeight = (fontScale: number): number =>
  TextStylesConstant.captionStrong.lineHeight *
    Math.min(fontScale, CompactMaxFontSizeMultiplierConstant) +
  SpacingConstant.xs * 2 +
  blockBorderWidth * 2;
