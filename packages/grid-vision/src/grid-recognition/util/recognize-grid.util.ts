import { findGridBoard } from '../../board/util/find-grid-board.util.ts';
import { classifyGlyph } from '../../glyph/util/classify-glyph.util.ts';
import { readGridGlyphs } from '../../glyph/util/read-grid-glyphs.util.ts';
import { GridRecognitionKindEnum } from '../enum/grid-recognition-kind.enum.ts';

import type { RgbaImageInterface } from '../../image/interface/rgba-image.interface.ts';
import type { GridRecognitionType } from '../type/grid-recognition.type.ts';

const HANDWRITTEN_CHROMA_DIFFERENCE = 20;
const HANDWRITTEN_LUMA_DIFFERENCE = 45;
const EMPTY_CELL = '.';
const ENTRY_SEPARATION = 4;

const findEntryThreshold = (values: readonly number[], minimumDifference: number): number => {
    const sorted = [...values].sort((first, second) => first - second);
    const total = sorted.reduce((sum, value) => sum + value, 0);
    const totalSquares = sorted.reduce((sum, value) => sum + value ** 2, 0);
    let lowSum = 0;
    let lowSquares = 0;
    let best = { spread: 0, difference: 0, deviation: 0, threshold: Infinity };

    for (let lowCount = 1; lowCount < sorted.length; lowCount += 1) {
        const below = sorted[lowCount - 1] ?? 0;

        lowSum += below;
        lowSquares += below ** 2;

        const highCount = sorted.length - lowCount;
        const difference = (total - lowSum) / highCount - lowSum / lowCount;
        const spread = lowCount * highCount * difference ** 2;

        if (spread > best.spread) {
            best = {
                spread,
                difference,
                deviation: Math.sqrt(
                    Math.max(0, lowSquares - lowSum ** 2 / lowCount + totalSquares - lowSquares - (total - lowSum) ** 2 / highCount) /
                        sorted.length
                ),
                threshold: ((sorted[lowCount] ?? 0) + below) / 2
            };
        }
    }

    return best.difference >= Math.max(minimumDifference, ENTRY_SEPARATION * best.deviation) ? best.threshold : Infinity;
};

export const recognizeGrid = (image: RgbaImageInterface, sourceScale = 1): GridRecognitionType => {
    const found = findGridBoard(image, sourceScale);

    if (found === null) {
        return { kind: GridRecognitionKindEnum.GRID_NOT_FOUND };
    }

    if (found.board === null) {
        return { kind: GridRecognitionKindEnum.LOCATED, closerRegion: found.closerRegion };
    }

    const cells = readGridGlyphs(image, found.board);
    const probabilities = cells.map(ink => (ink === null ? null : Array.from(classifyGlyph(ink.glyph))));
    const confidences = probabilities.map(digits => (digits === null ? 1 : Math.max(...digits)));
    const filled = cells.filter(ink => ink !== null);
    const lumaThreshold = findEntryThreshold(
        filled.map(ink => ink.luma),
        HANDWRITTEN_LUMA_DIFFERENCE
    );
    const chromaThreshold = findEntryThreshold(
        filled.map(ink => ink.chroma),
        HANDWRITTEN_CHROMA_DIFFERENCE
    );

    return {
        kind: GridRecognitionKindEnum.RECOGNIZED,
        handwritten: cells.map(ink => filled.length >= 3 && ink !== null && (ink.luma > lumaThreshold || ink.chroma > chromaThreshold)),
        puzzleString: probabilities
            .map((digits, cell) => (digits === null ? EMPTY_CELL : (digits.indexOf(confidences[cell] ?? 0) + 1).toString()))
            .join(''),
        confidences,
        probabilities
    };
};
