import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";

export const hasLargeText = (fontScale: number): boolean =>
  fontScale > CompactMaxFontSizeMultiplierConstant;
