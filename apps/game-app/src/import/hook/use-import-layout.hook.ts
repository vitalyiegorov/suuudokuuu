import { defaultSudokuConfig } from '@suuudokuuu/generator';
import { MaxFontSizeMultiplierConstant, SpacingConstant } from '@suuudokuuu/theme';
import { useRef, useState } from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

import { ShortScreenHeightConstant } from '../../@generic/constant/short-screen-height.constant.ts';
import { gameGetBoardGeometry } from '../../game/util/game-get-board-geometry.util.ts';
import { useSettings } from '../../preference/hook/use-settings.hook.ts';
import { ImportCompactPressHeightConstant } from '../constant/import-compact-press-height.constant.ts';
import { ImportHeaderHeightConstant } from '../constant/import-header-height.constant.ts';
import { ImportRegularPressHeightConstant } from '../constant/import-regular-press-height.constant.ts';

import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent, ScrollViewInstance } from 'react-native';

const ImportWebDetent = 0.975;
const ImportDetent = Platform.OS === 'web' ? ImportWebDetent : 1;
const ImportSheetHandleHeight = Platform.OS === 'web' ? 13 : 0;
const ImportBoardSideMax = 480;
const ImportBoardCellSizeMin = 25;
const ImportBoardSideMin = defaultSudokuConfig.fieldSize * ImportBoardCellSizeMin;
const ImportStatusLinesHeight = 44;
const ImportStatusWrapHeight = 18;
const ImportColumnWidthMin = 240;

const ImportBoardGeometryOptions = {
    reservedHeight: 0,
    fieldSize: defaultSudokuConfig.fieldSize,
    fieldGroupSize: defaultSudokuConfig.fieldGroupWidth
};

export const useImportLayout = (hasBoard: boolean) => {
    const window = useWindowDimensions();
    const { rt } = useUnistyles();
    const { cellMargin } = useSettings();
    const [measuredSheetHeight, setMeasuredSheetHeight] = useState<number>();
    const scrollRef = useRef<ScrollViewInstance>(null);
    const scrollOffset = useRef(0);

    const fontScale = Math.min(window.fontScale, MaxFontSizeMultiplierConstant);
    const isCompact = rt.screen.height < ShortScreenHeightConstant;
    const pressHeight = isCompact ? ImportCompactPressHeightConstant : ImportRegularPressHeightConstant;
    const gap = isCompact ? SpacingConstant.sm : SpacingConstant.md;
    const headerHeight = ImportHeaderHeightConstant - (isCompact ? SpacingConstant.md : 0);
    const contentInset = isCompact ? SpacingConstant.xs : SpacingConstant.md;
    const statusLinesHeight = ImportStatusLinesHeight + (isCompact ? 0 : ImportStatusWrapHeight);
    const statusHeight = gap + SpacingConstant.sm + statusLinesHeight * fontScale + ImportCompactPressHeightConstant;
    const frameSide = Math.min(window.width - SpacingConstant.md * 2, ImportBoardSideMax);
    const frameGeometry = { ...ImportBoardGeometryOptions, cellMargin, availableWidth: frameSide, availableHeight: frameSide };
    const frameWidth = gameGetBoardGeometry(frameGeometry).boardSize;
    const dockHeight = pressHeight * 3 + gap * 2 + rt.insets.bottom;
    const contentHeight = ImportSheetHandleHeight + headerHeight + frameWidth + statusHeight + contentInset * 2 + dockHeight;
    const maximumSheetHeight = Platform.OS === 'web' ? window.height : window.height - rt.insets.top;
    const calculatedSheetHeight = Math.min(contentHeight, maximumSheetHeight * ImportDetent);
    const sheetHeight = Math.min(calculatedSheetHeight, measuredSheetHeight ?? calculatedSheetHeight);
    const areaHeight = sheetHeight - ImportSheetHandleHeight - headerHeight - dockHeight - contentInset * 2;
    const boardSide = Math.floor(Math.max(ImportBoardSideMin, Math.min(frameSide, areaHeight - statusHeight)));
    const boardGeometry = gameGetBoardGeometry({ ...frameGeometry, availableWidth: boardSide, availableHeight: boardSide });
    const detents = [calculatedSheetHeight / maximumSheetHeight];
    const columnWidth = Math.min(frameWidth, Math.max(boardGeometry.boardSize, ImportColumnWidthMin));
    const handleScrollLayout = ({ nativeEvent: { layout } }: LayoutChangeEvent) => {
        if (layout.height > 0) {
            setMeasuredSheetHeight(layout.y + layout.height + (hasBoard ? dockHeight : 0));
        }
    };
    const scrollLayoutProps = Platform.OS !== 'web' && { onLayout: handleScrollLayout };
    const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        scrollOffset.current = event.nativeEvent.contentOffset.y;
    };
    const scrollToCell = (cellIndex: number) => {
        const rowHeight = boardGeometry.boardSize / defaultSudokuConfig.fieldSize;
        const rowTop = Math.floor(cellIndex / defaultSudokuConfig.fieldSize) * rowHeight;
        const offset = Math.max(0, Math.ceil(rowTop + rowHeight - areaHeight), Math.min(rowTop, scrollOffset.current));

        if (offset !== scrollOffset.current) {
            scrollRef.current?.scrollTo({ y: offset, animated: false });
        }
    };

    return {
        boardGeometry,
        columnWidth,
        detents,
        dockHeight,
        handleScroll,
        isCompact,
        scrollLayoutProps,
        scrollRef,
        scrollToCell,
        statusHeight
    };
};
