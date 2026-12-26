import { GRID_VISION } from '../../@generic/constant/grid-vision.constant';

import type { BinaryImageInterface } from '../../image/interface/binary-image.interface';

const { CELL_SIZE, LINE_BAND, WARPED_GRID_SIZE } = GRID_VISION;
const MINIMUM_STROKE_LENGTH = 1.2 * CELL_SIZE;
const MAXIMUM_DASH_GAP = 8;
const MINIMUM_DASH_INK_RATIO = 0.5;
const THICKNESS_QUANTILE = 0.25;
const THICKNESS_TOLERANCE = 2;

const measureThickness = (mask: BinaryImageInterface, index: number, across: number): number => {
    let before = index;
    let after = index;
    const { length } = mask.data;

    while (before - across >= 0 && mask.data[before - across] === 1 && index - before < CELL_SIZE * across) {
        before -= across;
    }

    while (after + across < length && mask.data[after + across] === 1 && after - index < CELL_SIZE * across) {
        after += across;
    }

    return (after - before) / across + 1;
};

const markThinStroke = (mask: BinaryImageInterface, run: readonly number[], across: number, strokes: number[]): void => {
    const thicknesses = new Float32Array(run.length);

    for (let position = 0; position < run.length; position += 1) {
        const index = run[position] ?? 0;

        thicknesses[position] = mask.data[index] === 1 ? measureThickness(mask, index, across) : CELL_SIZE;
    }

    const sortedThicknesses = thicknesses.slice();

    sortedThicknesses.sort();

    const limit = (sortedThicknesses[Math.floor(THICKNESS_QUANTILE * thicknesses.length)] ?? 0) + THICKNESS_TOLERANCE;

    for (let position = 0; position < run.length; position += 1) {
        const index = run[position] ?? 0;

        if ((thicknesses[position] ?? 0) <= limit && mask.data[index] === 1) {
            strokes.push(index);
        }
    }
};

const isNearGridLine = (position: number): boolean => {
    const offset = position % CELL_SIZE;

    return offset <= LINE_BAND || offset >= CELL_SIZE - LINE_BAND;
};

const listRun = (first: number, last: number, step: number): number[] =>
    Array.from({ length: (last - first) / step + 1 }, (_, offset) => first + offset * step);

const markLongRuns = (mask: BinaryImageInterface, line: number, step: number, strokes: number[]): void => {
    const size = WARPED_GRID_SIZE;
    const maximumGap = MAXIMUM_DASH_GAP * step;
    const minimumLength = MINIMUM_STROKE_LENGTH;
    const minimumInkRatio = MINIMUM_DASH_INK_RATIO;
    const across = step === 1 ? size : 1;
    const { data } = mask;
    const origin = line * across;
    const end = origin + size * step;
    let start = -1;
    let last = -1;
    let ink = 0;

    for (let index = origin; index < end; index += step) {
        if (data[index] === 1) {
            if (start === -1 || index - last > maximumGap) {
                const length = (last - start) / step + 1;

                if (start !== -1 && length >= minimumLength && ink >= minimumInkRatio * length) {
                    markThinStroke(mask, listRun(start, last, step), across, strokes);
                }

                start = index;
                ink = 0;
            }

            ink += 1;
            last = index;
        }
    }

    const finalLength = (last - start) / step + 1;

    if (start !== -1 && finalLength >= minimumLength && ink >= minimumInkRatio * finalLength) {
        markThinStroke(mask, listRun(start, last, step), across, strokes);
    }
};

const eraseStrokes = (mask: BinaryImageInterface, strokes: readonly number[], across: number, data: Uint8Array): void => {
    const { length } = data;
    const marked = new Uint8Array(length);

    for (const index of strokes) {
        marked[index] = 1;
    }

    for (const index of strokes) {
        if (marked[index] === 1 && (index < across || marked[index - across] === 0)) {
            let end = index;

            while (end + across < length && marked[end + across] === 1) {
                end += across;
            }

            const isCrossed = index >= across && end + across < length && mask.data[index - across] === 1 && mask.data[end + across] === 1;

            for (let position = index; position <= end; position += across) {
                marked[position] = 0;

                if (!isCrossed) {
                    data[position] = 0;
                }
            }
        }
    }
};

export const eraseAnnotationStrokes = (mask: BinaryImageInterface): BinaryImageInterface => {
    const rowStrokes: number[] = [];
    const columnStrokes: number[] = [];

    for (let line = 0; line < WARPED_GRID_SIZE; line += 1) {
        if (!isNearGridLine(line)) {
            markLongRuns(mask, line, 1, rowStrokes);
            markLongRuns(mask, line, WARPED_GRID_SIZE, columnStrokes);
        }
    }

    if (rowStrokes.length === 0 && columnStrokes.length === 0) {
        return mask;
    }

    const data = mask.data.slice();

    eraseStrokes(mask, rowStrokes, WARPED_GRID_SIZE, data);
    eraseStrokes(mask, columnStrokes, 1, data);

    return { ...mask, data };
};
