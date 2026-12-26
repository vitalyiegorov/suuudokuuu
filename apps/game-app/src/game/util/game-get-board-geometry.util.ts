import { PixelRatio, Platform } from 'react-native';

import { isPositiveNumber } from '@rnw-community/shared';

import { BoardCellSizeCapConstant } from '../constant/board-cell-size.constant.ts';

import type { BoardGeometryInterface } from '../interface/board-geometry.interface.ts';
import type { GameGetBoardGeometryOptionsInterface } from '../interface/game-get-board-geometry-options.interface.ts';

const referenceBoardSize = 400;

export const gameGetBoardGeometry = ({
    availableWidth,
    availableHeight,
    reservedHeight,
    fieldSize,
    fieldGroupSize,
    cellMargin
}: GameGetBoardGeometryOptionsInterface): BoardGeometryInterface => {
    const constrainedHeight = Math.max(0, availableHeight - reservedHeight);
    const availableSquareSize = Math.max(0, Math.min(availableWidth, constrainedHeight));
    const pixelsPerPoint = Platform.OS === 'web' ? 1 : PixelRatio.get();
    const spacingScale = Math.min(availableSquareSize, fieldSize * BoardCellSizeCapConstant) / referenceBoardSize;
    const scaledCellMargin = Math.round(cellMargin * spacingScale * pixelsPerPoint) / pixelsPerPoint;
    const groupGapsSize = Math.floor((fieldSize - 1) / fieldGroupSize) * scaledCellMargin;
    const cellsSize = Math.floor(((availableSquareSize - groupGapsSize) / fieldSize) * pixelsPerPoint) / pixelsPerPoint;
    const cellSize = Math.min(BoardCellSizeCapConstant, cellsSize);

    return {
        boardSize: isPositiveNumber(cellSize) ? fieldSize * cellSize + groupGapsSize : 0,
        cellMargin: scaledCellMargin,
        cellSize
    };
};
