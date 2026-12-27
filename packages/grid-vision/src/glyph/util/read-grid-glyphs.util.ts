import { GRID_VISION } from '../../@generic/constant/grid-vision.constant.ts';

import { eraseAnnotationStrokes } from './erase-annotation-strokes.util.ts';
import { readBoardInk } from './read-board-ink.util.ts';

import type { WarpedBoardInterface } from '../../board/interface/warped-board.interface.ts';
import type { RgbaImageInterface } from '../../image/interface/rgba-image.interface.ts';

const { MAXIMUM_GRAY } = GRID_VISION;
const PENCIL_MARK_HEIGHT_RATIO = 0.6;
const DIGIT_HEIGHT_QUANTILE = 0.9;

export const readGridGlyphs = (image: RgbaImageInterface, board: WarpedBoardInterface) => {
    const cleanBoard = { ...board, mask: eraseAnnotationStrokes(board.mask) };
    const cells = readBoardInk(image, cleanBoard);
    const filled = cells.filter(ink => ink !== null);
    const strokeHeights = filled.map(ink => ink.strokeHeight);
    const backgroundChromas = filled.map(ink => ink.backgroundChroma);

    strokeHeights.sort((first, second) => first - second);
    backgroundChromas.sort((first, second) => first - second);

    const minimumStrokeHeight = PENCIL_MARK_HEIGHT_RATIO * (strokeHeights[Math.floor(DIGIT_HEIGHT_QUANTILE * strokeHeights.length)] ?? 0);
    const boardChroma = backgroundChromas[Math.floor(filled.length / 2)] ?? 0;

    return cells.map(ink =>
        ink === null || ink.strokeHeight < minimumStrokeHeight
            ? null
            : {
                  glyph: ink.glyph,
                  chroma: Math.max(0, ink.chroma - Math.max(0, ink.backgroundChroma - boardChroma)),
                  luma: ink.isDarkInk ? ink.luma : MAXIMUM_GRAY - ink.luma
              }
    );
};
