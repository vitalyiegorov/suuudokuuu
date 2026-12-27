import { defaultSudokuConfig } from '@suuudokuuu/generator';
import { useEffect, useEffectEvent, useRef } from 'react';

import { isDefined } from '@rnw-community/shared';

import type { useImportLayout } from './use-import-layout.hook.ts';
import type { NativeScrollEvent, NativeSyntheticEvent, ScrollViewInstance } from 'react-native';

export const useImportScroll = (
    { areaHeight, boardGeometry }: Pick<ReturnType<typeof useImportLayout>, 'areaHeight' | 'boardGeometry'>,
    selectedCellIndex: number | null
) => {
    const scrollRef = useRef<ScrollViewInstance>(null);
    const scrollOffset = useRef(0);
    const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        scrollOffset.current = event.nativeEvent.contentOffset.y;
    };
    const scrollToCell = useEffectEvent((cellIndex: number | null) => {
        if (!isDefined(cellIndex)) {
            return;
        }
        const rowHeight = boardGeometry.boardSize / defaultSudokuConfig.fieldSize;
        const rowTop = Math.floor(cellIndex / defaultSudokuConfig.fieldSize) * rowHeight;
        const offset = Math.max(0, Math.ceil(rowTop + rowHeight - areaHeight), Math.min(rowTop, scrollOffset.current));

        if (offset !== scrollOffset.current) {
            scrollRef.current?.scrollTo({ y: offset, animated: false });
        }
    });

    useEffect(() => scrollToCell(selectedCellIndex), [selectedCellIndex]);

    return { handleScroll, scrollRef };
};
