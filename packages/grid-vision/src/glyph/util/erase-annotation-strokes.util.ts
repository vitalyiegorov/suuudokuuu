import { GRID_VISION } from '../../@generic/constant/grid-vision.constant.ts';

import type { BinaryImageInterface } from '../../image/interface/binary-image.interface.ts';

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

const isNearGridLine = (position: number): boolean => {
    const offset = position % CELL_SIZE;

    return offset <= LINE_BAND || offset >= CELL_SIZE - LINE_BAND;
};

class AnnotationStrokes {
    private readonly strokes: number[] = [];
    private readonly across: number;
    private readonly maximumGap: number;

    constructor(
        private readonly mask: BinaryImageInterface,
        private readonly step: number
    ) {
        this.across = step === 1 ? WARPED_GRID_SIZE : 1;
        this.maximumGap = MAXIMUM_DASH_GAP * step;
    }

    get isEmpty(): boolean {
        return this.strokes.length === 0;
    }

    markLongRuns(origin: number): void {
        const {
            mask: { data },
            step,
            maximumGap
        } = this;
        const end = origin + WARPED_GRID_SIZE * step;
        let start = -1;
        let last = -1;
        let ink = 0;

        for (let index = origin; index < end; index += step) {
            if (data[index] === 1) {
                if (start === -1 || index - last > maximumGap) {
                    this.markThinStroke(start, last, ink);
                    start = index;
                    ink = 0;
                }

                ink += 1;
                last = index;
            }
        }

        this.markThinStroke(start, last, ink);
    }

    eraseStrokes(data: Uint8Array): void {
        const { strokes, across, mask } = this;
        const { length } = data;
        const marked = this.markPixels(length);

        for (const index of strokes) {
            if (marked[index] === 1 && (index < across || marked[index - across] === 0)) {
                let end = index;

                while (end + across < length && marked[end + across] === 1) {
                    end += across;
                }

                const isCrossed =
                    index >= across && end + across < length && mask.data[index - across] === 1 && mask.data[end + across] === 1;

                for (let position = index; position <= end; position += across) {
                    marked[position] = 0;

                    if (!isCrossed) {
                        data[position] = 0;
                    }
                }
            }
        }
    }

    private markPixels(length: number): Uint8Array {
        const marked = new Uint8Array(length);

        for (const index of this.strokes) {
            marked[index] = 1;
        }

        return marked;
    }

    private markThinStroke(first: number, last: number, ink: number): void {
        const { step, mask, strokes } = this;
        const length = (last - first) / step + 1;

        if (first === -1 || length < MINIMUM_STROKE_LENGTH || ink < MINIMUM_DASH_INK_RATIO * length) {
            return;
        }

        const thicknesses = this.measureRun(first, length);
        const sortedThicknesses = thicknesses.slice();

        sortedThicknesses.sort();

        const limit = (sortedThicknesses[Math.floor(THICKNESS_QUANTILE * length)] ?? 0) + THICKNESS_TOLERANCE;

        for (let position = 0; position < length; position += 1) {
            const index = first + position * step;

            if ((thicknesses[position] ?? 0) <= limit && mask.data[index] === 1) {
                strokes.push(index);
            }
        }
    }

    private measureRun(first: number, length: number): Float32Array {
        const { mask, step, across } = this;
        const thicknesses = new Float32Array(length);

        for (let position = 0; position < length; position += 1) {
            const index = first + position * step;

            thicknesses[position] = mask.data[index] === 1 ? measureThickness(mask, index, across) : CELL_SIZE;
        }

        return thicknesses;
    }
}

export const eraseAnnotationStrokes = (mask: BinaryImageInterface): BinaryImageInterface => {
    const rowStrokes = new AnnotationStrokes(mask, 1);
    const columnStrokes = new AnnotationStrokes(mask, WARPED_GRID_SIZE);

    for (let line = 0; line < WARPED_GRID_SIZE; line += 1) {
        if (!isNearGridLine(line)) {
            rowStrokes.markLongRuns(line * WARPED_GRID_SIZE);
            columnStrokes.markLongRuns(line);
        }
    }

    if (rowStrokes.isEmpty && columnStrokes.isEmpty) {
        return mask;
    }

    const data = mask.data.slice();

    rowStrokes.eraseStrokes(data);
    columnStrokes.eraseStrokes(data);

    return { ...mask, data };
};
