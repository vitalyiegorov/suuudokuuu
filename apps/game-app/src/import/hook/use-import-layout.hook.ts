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

import { ShortScreenHeightConstant } from "../../@generic/constant/short-screen-height.constant.ts";
import { gameGetBoardGeometry } from "../../game/util/game-get-board-geometry.util.ts";
import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { ImportHeaderHeightConstant } from "../constant/import-header-height.constant.ts";

import type { LayoutChangeEvent } from "react-native";

const ImportWebDetent = 0.975;
const ImportDetent = Platform.OS === "web" ? ImportWebDetent : 1;
const CanSheetGrow = Platform.OS !== "android";
const ImportBoardSideMax = Platform.OS === "web" ? 480 : 640;
const ImportWideWindowMin = 900;
const ImportWideBoardSideMax = 560;
const ImportWideControlsWidth = 280;
const ImportSingleRowFrameMin = 560;
const ImportSingleRowWindowHeightMin = 900;
const ImportPadKeyCount = 10;
const ImportBoardCellSizeMin = 26;
const ImportBoardSideMin = defaultSudokuConfig.fieldSize * ImportBoardCellSizeMin;
const ImportStatusLinesHeight = 44;
const ImportStatusWrapHeight = 18;
const ImportSourceRowCount = 3;
const ImportSourcesHeight =
  ControlSizeConstant.lg + ControlSizeConstant.md * ImportSourceRowCount + ControlSizeConstant.lg;

const ImportBoardGeometryOptions = {
  reservedHeight: 0,
  fieldSize: defaultSudokuConfig.fieldSize,
  fieldGroupSize: defaultSudokuConfig.fieldGroupWidth,
};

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
  const canStatusWrap = Platform.OS === "web" && !isCompact;
  const statusLinesHeight = ImportStatusLinesHeight + (canStatusWrap ? ImportStatusWrapHeight : 0);
  const statusHeight = gap * 2 + statusLinesHeight * statusFontScale + ControlSizeConstant.sm;
  const isWide =
    Platform.OS !== "web" && window.width >= ImportWideWindowMin && window.width > window.height;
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
  const isSingleRow =
    !isWide &&
    frameSide >= ImportSingleRowFrameMin &&
    window.height >= ImportSingleRowWindowHeightMin;
  const padRowCount = isSingleRow ? 1 : 2;
  const padRowHeight = isWide || isSingleRow ? ControlSizeConstant.lg : pressHeight;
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
    controlsWidth: isWide ? ImportWideControlsWidth : boardGeometry.boardSize,
    detents,
    dockHeight,
    dockInset,
    isCompact,
    isWide,
    padRowHeight,
    padRowLength: ImportPadKeyCount / padRowCount,
    scrollLayoutProps,
    statusHeight,
    statusWidth: isWide ? ImportWideControlsWidth : frameSide,
  };
};
