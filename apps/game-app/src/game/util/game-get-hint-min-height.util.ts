import {
  CompactMaxFontSizeMultiplierConstant,
  MaxFontSizeMultiplierConstant,
  SpacingConstant,
} from "@suuudokuuu/theme";

import { gameGetChainRowHeight } from "./game-get-chain-row-height.util.ts";
import { gameGetHintFooterHeight } from "./game-get-hint-footer-height.util.ts";
import { gameGetHintSpacing } from "./game-get-hint-spacing.util.ts";

const headerLineHeight = 22;
const chainLineHeight = 18;
const narrationLineHeight = 22;
const narrationLines = 2;
const showAnswerRowHeight = 44;
const panelBorderWidth = 1;
const compactHeaderHeight = 44;

export const gameGetHintMinHeight = (fontScale: number, screenHeight: number): number => {
  const isLargeText = fontScale > 1;
  const textScale = Math.min(fontScale, MaxFontSizeMultiplierConstant);
  const compactTextScale = Math.min(fontScale, CompactMaxFontSizeMultiplierConstant);
  const headerHeight = Math.max(
    compactHeaderHeight,
    (headerLineHeight + chainLineHeight) * compactTextScale,
  );
  const narrationHeight =
    narrationLines * narrationLineHeight * textScale +
    (isLargeText ? 0 : gameGetChainRowHeight(fontScale) + SpacingConstant.xs);
  const footerHeight =
    gameGetHintFooterHeight(fontScale) +
    (isLargeText ? showAnswerRowHeight + SpacingConstant.sm : 0);

  return (
    headerHeight +
    narrationHeight +
    footerHeight +
    gameGetHintSpacing(screenHeight) * 2 +
    SpacingConstant.xs * 3 +
    panelBorderWidth * 2
  );
};
