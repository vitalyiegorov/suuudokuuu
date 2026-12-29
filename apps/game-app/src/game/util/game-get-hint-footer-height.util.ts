import { CompactMaxFontSizeMultiplierConstant, SpacingConstant } from "@suuudokuuu/theme";

const compactButtonHeight = 44;
const twoLineLabelHeight = 40;

export const gameGetHintFooterHeight = (fontScale: number): number =>
  Math.max(
    compactButtonHeight,
    twoLineLabelHeight * Math.min(fontScale, CompactMaxFontSizeMultiplierConstant) +
      SpacingConstant.sm,
  );
