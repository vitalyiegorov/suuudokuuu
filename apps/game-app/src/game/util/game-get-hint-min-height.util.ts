import {
  CompactMaxFontSizeMultiplierConstant,
  MaxFontSizeMultiplierConstant,
  SpacingConstant,
} from "@suuudokuuu/theme";

import { ShortScreenHeightConstant } from "../../@generic/constant/short-screen-height.constant.ts";

import { gameGetHintFooterHeight } from "./game-get-hint-footer-height.util.ts";

const headerLineHeight = 22;
const chainLineHeight = 18;
const narrationLineHeight = 22;
const minimumNarrationLines = 3;
const tightNarrationLines = 2;
const showAnswerRowHeight = 44;
const panelBorderWidth = 1;
const compactHeaderHeight = 44;

export const gameGetHintMinHeight = (fontScale: number, screenHeight: number): number => {
  const isLargeText = fontScale > 1;
  const narrationLines =
    isLargeText || screenHeight < ShortScreenHeightConstant
      ? tightNarrationLines
      : minimumNarrationLines;
  const textScale = Math.min(fontScale, MaxFontSizeMultiplierConstant);
  const compactTextScale = Math.min(fontScale, CompactMaxFontSizeMultiplierConstant);
  const headerHeight = Math.max(
    compactHeaderHeight,
    (headerLineHeight + chainLineHeight) * compactTextScale,
  );
  const narrationHeight = narrationLines * narrationLineHeight * textScale;
  const footerHeight =
    gameGetHintFooterHeight(fontScale) +
    (isLargeText ? showAnswerRowHeight + SpacingConstant.sm : 0);

  return (
    headerHeight +
    narrationHeight +
    footerHeight +
    SpacingConstant.md * 2 +
    SpacingConstant.xs * 3 +
    panelBorderWidth * 2
  );
};
