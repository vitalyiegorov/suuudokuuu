import { defaultSudokuConfig } from '@suuudokuuu/generator';
import { useState } from 'react';

import { isPositiveNumber } from '@rnw-community/shared';

import { useSettings } from '../../preference/hook/use-settings.hook.ts';
import { gameGetBoardGeometry } from '../utils/game-get-board-geometry.util.ts';

import type { BoardAreaGeometryInterface } from '../interface/board-area-geometry.interface.ts';
import type { LayoutChangeEvent } from 'react-native';

export const useBoardGeometry = (reservedHeight: number): BoardAreaGeometryInterface => {
    const { cellMargin } = useSettings();

    const [boardArea, setBoardArea] = useState({ width: 0, height: 0 });

    const onBoardAreaLayout = (event: LayoutChangeEvent) => {
        const { width, height } = event.nativeEvent.layout;

        if (!isPositiveNumber(width) || !isPositiveNumber(height)) {
            return;
        }

        setBoardArea({ width, height });
    };

    const boardGeometry = gameGetBoardGeometry({
        availableWidth: boardArea.width,
        availableHeight: boardArea.height,
        reservedHeight,
        fieldSize: defaultSudokuConfig.fieldSize,
        fieldGroupSize: defaultSudokuConfig.fieldGroupHeight,
        cellMargin
    });

    return { ...boardGeometry, onBoardAreaLayout };
};
