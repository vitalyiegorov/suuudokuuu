import { defaultSudokuConfig } from '@suuudokuuu/generator';
import { useRef } from 'react';

import type { NativeScrollEvent, NativeSyntheticEvent, ScrollViewInstance } from 'react-native';

export const useImportScroll = (boardSize: number, areaHeight: number) => {
    const scrollRef = useRef<ScrollViewInstance>(null);
    const scrollOffset = useRef(0);
    const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        scrollOffset.current = event.nativeEvent.contentOffset.y;
    };
    const scrollToCell = (cellIndex: number) => {
        const rowHeight = boardSize / defaultSudokuConfig.fieldSize;
        const rowTop = Math.floor(cellIndex / defaultSudokuConfig.fieldSize) * rowHeight;
        const offset = Math.max(0, Math.ceil(rowTop + rowHeight - areaHeight), Math.min(rowTop, scrollOffset.current));

        if (offset !== scrollOffset.current) {
            scrollRef.current?.scrollTo({ y: offset, animated: false });
        }
    };

    return { handleScroll, scrollRef, scrollToCell };
};
