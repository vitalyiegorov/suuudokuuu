import { defaultSudokuConfig } from "@suuudokuuu/generator";
import {
  CompactMaxFontSizeMultiplierConstant,
  ControlSizeConstant,
  MaxFontSizeMultiplierConstant,
  SpacingConstant,
} from "@suuudokuuu/theme";
import { useState } from "react";
import { Platform, useWindowDimensions } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { IsPadConstant } from "../../@generic/constant/is-pad.constant.ts";
import { ShortScreenHeightConstant } from "../../@generic/constant/short-screen-height.constant.ts";
import { gameGetBoardGeometry } from "../../game/util/game-get-board-geometry.util.ts";
import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { ImportHeaderHeightConstant } from "../constant/import-header-height.constant.ts";

import type { LayoutChangeEvent } from "react-native";

const ImportWebDetent = 0.975;
const ImportDetent = Platform.OS === "web" ? ImportWebDetent : 1;
const CanSheetGrow = Platform.OS !== "android";
const ImportWebBoardSideMax = 480;
const ImportNativeBoardSideMax = 720;
const ImportBoardSideMax = Platform.OS === "web" ? ImportWebBoardSideMax : ImportNativeBoardSideMax;
const ImportPadWideWindowMin = 1000;
const ImportAndroidWideWindowMin = 900;
const ImportWideWindowMin = IsPadConstant ? ImportPadWideWindowMin : ImportAndroidWideWindowMin;
const ImportWideBoardSideMax = 560;
const ImportWideControlsWidth = 280;
const ImportWidePad = { padRowCount: 2, padRowHeight: 56 };
const ImportWideText = {
  controlsWidth: ImportWideControlsWidth,
  guidanceLineCount: 3,
  statusLineCount: 2,
  statusWidth: ImportWideControlsWidth,
};
const ImportStackedStatusLineCount = Platform.OS === "web" ? 2 : 1;
const ImportSingleRowFrameMin = 560;
const ImportSingleRowWindowHeightMin = 900;
const ImportBoardCellSizeMin = 26;
const ImportBoardSideMin = defaultSudokuConfig.fieldSize * ImportBoardCellSizeMin;
const ImportStatusLinesHeight = 44;
const ImportStatusWrapHeight = 18;
const ImportWideStatusWrapHeight = 58;
const ImportSourceRowCount = 3;
const ImportSourcesHeight =
  ControlSizeConstant.lg + ControlSizeConstant.md * ImportSourceRowCount + ControlSizeConstant.lg;

const ImportBoardGeometryOptions = {
  reservedHeight: 0,
  fieldSize: defaultSudokuConfig.fieldSize,
  fieldGroupSize: defaultSudokuConfig.fieldGroupWidth,
};

const getStackedPad = (frameSide: number, windowHeight: number, pressHeight: number) =>
  frameSide >= ImportSingleRowFrameMin && windowHeight >= ImportSingleRowWindowHeightMin
    ? { padRowCount: 1, padRowHeight: ControlSizeConstant.lg }
    : { padRowCount: 2, padRowHeight: pressHeight };

const getStackedText = (controlsWidth: number, statusWidth: number) => ({
  controlsWidth,
  guidanceLineCount: 1,
  statusLineCount: ImportStackedStatusLineCount,
  statusWidth,
});

export const useImportLayout = (hasBoard: boolean) => {
  const window = useWindowDimensions();
  const { rt } = useUnistyles();
  const { cellMargin } = useSettings();
  const [measuredSheetHeight, setMeasuredSheetHeight] = useState<number>();

  const fontScale = Math.min(window.fontScale, MaxFontSizeMultiplierConstant);
  const isCompact = rt.screen.height < ShortScreenHeightConstant;
  const pressHeight = isCompact ? ControlSizeConstant.sm : ControlSizeConstant.md;
  const gap = isCompact ? SpacingConstant.sm : SpacingConstant.md;
  const headerHeight = ImportHeaderHeightConstant - (isCompact ? SpacingConstant.sm : 0);
  const contentInset = isCompact ? SpacingConstant.xs : SpacingConstant.md;
  const statusFontScale = Math.min(fontScale, CompactMaxFontSizeMultiplierConstant);
  const isWide =
    Platform.OS !== "web" && window.width >= ImportWideWindowMin && window.width > window.height;
  const webWrapHeight = Platform.OS === "web" && !isCompact ? ImportStatusWrapHeight : 0;
  const statusLinesHeight =
    ImportStatusLinesHeight + (isWide ? ImportWideStatusWrapHeight : webWrapHeight);
  const statusHeight = gap * 2 + statusLinesHeight * statusFontScale + ControlSizeConstant.sm;
  const frameSide = Math.min(
    window.width - SpacingConstant.md * 2,
    isWide ? ImportWideBoardSideMax : ImportBoardSideMax,
  );
  const frameGeometry = {
    ...ImportBoardGeometryOptions,
    cellMargin,
    availableWidth: frameSide,
    availableHeight: frameSide,
  };
  const frameWidth = gameGetBoardGeometry(frameGeometry).boardSize;
  const dockInset = isWide ? 0 : gap + rt.insets.bottom;
  const { padRowCount, padRowHeight } = isWide
    ? ImportWidePad
    : getStackedPad(frameSide, window.height, pressHeight);
  const dockHeight = padRowHeight * padRowCount + pressHeight + gap + dockInset;
  const contentHeight = headerHeight + frameWidth + statusHeight + contentInset * 2 + dockHeight;
  const sourcesHeight =
    headerHeight + ImportSourcesHeight * fontScale + SpacingConstant.lg * 2 + SpacingConstant.md;
  const topInset = Platform.OS === "web" ? 0 : rt.insets.top;
  const maximumSheetHeight = window.height - topInset;
  const fullSheetHeight = maximumSheetHeight * ImportDetent;
  const calculatedSheetHeight =
    Platform.OS === "web" ? Math.min(contentHeight, fullSheetHeight) : fullSheetHeight;
  const sheetHeight = Math.min(calculatedSheetHeight, measuredSheetHeight ?? calculatedSheetHeight);
  const areaHeight =
    sheetHeight - headerHeight - contentInset * 2 - (isWide ? rt.insets.bottom : dockHeight);
  const boardSide = Math.floor(
    Math.max(ImportBoardSideMin, Math.min(frameSide, areaHeight - (isWide ? 0 : statusHeight))),
  );
  const boardGeometry = gameGetBoardGeometry({
    ...frameGeometry,
    availableWidth: boardSide,
    availableHeight: boardSide,
  });
  const isFullSheet = hasBoard || !CanSheetGrow;
  const shownSheetHeight = isFullSheet ? calculatedSheetHeight : sourcesHeight;
  const detents = [Math.min(shownSheetHeight / maximumSheetHeight, ImportDetent)];
  const handleScrollLayout = ({ nativeEvent: { layout } }: LayoutChangeEvent) => {
    const newSheetHeight = layout.y + layout.height + (hasBoard && !isWide ? dockHeight : 0);

    if (Math.floor(newSheetHeight - rt.insets.bottom) > sourcesHeight) {
      setMeasuredSheetHeight(newSheetHeight);
    }
  };
  const scrollLayoutProps = Platform.OS !== "web" && { onLayout: handleScrollLayout };

  return {
    areaHeight,
    boardGeometry,
    detents,
    dockHeight,
    dockInset,
    isCompact,
    isWide,
    padRowHeight,
    padRowCount,
    scrollLayoutProps,
    statusHeight,
    ...(isWide ? ImportWideText : getStackedText(boardGeometry.boardSize, frameSide)),
  };
};
