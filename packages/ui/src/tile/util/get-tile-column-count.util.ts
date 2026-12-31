import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";

const TileSpace = 90;
const MaximumColumnCount = 6;

export const getTileColumnCount = (screenWidth: number, fontScale: number): number =>
  Math.min(
    Math.floor(
      screenWidth /
        (TileSpace * Math.min(Math.max(fontScale, 1), CompactMaxFontSizeMultiplierConstant)),
    ),
    MaximumColumnCount,
  );
