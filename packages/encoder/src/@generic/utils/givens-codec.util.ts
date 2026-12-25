import { GRID_CELL_COUNT } from '../constants/grid-cell-count.constant';
import { GRID_EMPTY_CELL } from '../constants/grid-empty-cell.constant';
import { PACKED_VALUES_FORMAT } from '../constants/packed-values-format.constant';
import { SOLUTION_STEP_FORMAT } from '../constants/solution-step-format.constant';

import { isValidCellValue } from './is-valid-cell-value.util';

import type { BitInputStream, BitOutputStream } from '@thi.ng/bitstream';

const VALUE_BASE = 9;
const VALUE_BASE_SQUARED = VALUE_BASE * VALUE_BASE;
const VALUE_BASE_CUBED = VALUE_BASE * VALUE_BASE * VALUE_BASE;
const VALUE_TRIPLET_SIZE = 3;
const VALUE_PAIR_SIZE = 2;

export const writePackedValues = (out: BitOutputStream, values: number[]): void => {
    for (const value of values) {
        if (!isValidCellValue(value)) {
            throw new Error('Invalid sudoku cell value');
        }
    }

    let index = 0;
    while (values.length - index >= VALUE_TRIPLET_SIZE) {
        const packed = (values[index] - 1) * VALUE_BASE_SQUARED + (values[index + 1] - 1) * VALUE_BASE + (values[index + 2] - 1);

        out.write(packed, PACKED_VALUES_FORMAT.tripletBits);
        index += VALUE_TRIPLET_SIZE;
    }

    const remaining = values.length - index;
    if (remaining === VALUE_PAIR_SIZE) {
        out.write((values[index] - 1) * VALUE_BASE + (values[index + 1] - 1), PACKED_VALUES_FORMAT.pairBits);
    } else if (remaining === 1) {
        out.write(values[index] - 1, SOLUTION_STEP_FORMAT.valueBits);
    }
};

const readRemainingPackedValues = (input: BitInputStream, remaining: number, values: number[]): void => {
    if (remaining === VALUE_PAIR_SIZE) {
        const packed = input.read(PACKED_VALUES_FORMAT.pairBits);
        if (packed >= VALUE_BASE_SQUARED) {
            throw new Error('Invalid packed cell values');
        }

        values.push(Math.floor(packed / VALUE_BASE) + 1, (packed % VALUE_BASE) + 1);
    } else if (remaining === 1) {
        const packed = input.read(SOLUTION_STEP_FORMAT.valueBits);
        if (packed >= VALUE_BASE) {
            throw new Error('Invalid packed cell values');
        }

        values.push(packed + 1);
    }
};

export const readPackedValues = (input: BitInputStream, count: number): number[] => {
    const values: number[] = [];

    while (count - values.length >= VALUE_TRIPLET_SIZE) {
        const packed = input.read(PACKED_VALUES_FORMAT.tripletBits);
        if (packed >= VALUE_BASE_CUBED) {
            throw new Error('Invalid packed cell values');
        }

        values.push(
            Math.floor(packed / VALUE_BASE_SQUARED) + 1,
            (Math.floor(packed / VALUE_BASE) % VALUE_BASE) + 1,
            (packed % VALUE_BASE) + 1
        );
    }

    readRemainingPackedValues(input, count - values.length, values);

    return values;
};

export const writeGivens = (out: BitOutputStream, givens: string): void => {
    const values: number[] = [];

    for (let cellIndex = 0; cellIndex < GRID_CELL_COUNT; cellIndex += 1) {
        const char = givens.charAt(cellIndex);
        const isGiven = char !== GRID_EMPTY_CELL;

        out.write(isGiven ? 1 : 0, 1);

        if (isGiven) {
            values.push(parseInt(char, 10));
        }
    }

    writePackedValues(out, values);
};

export const readGivens = (input: BitInputStream): string => {
    const mask: boolean[] = [];

    for (let cellIndex = 0; cellIndex < GRID_CELL_COUNT; cellIndex += 1) {
        mask.push(input.read(1) === 1);
    }

    const values = readPackedValues(input, mask.filter(Boolean).length);

    let result = '';
    let valueIndex = 0;
    for (const isGiven of mask) {
        if (isGiven) {
            result += values[valueIndex].toString();
            valueIndex += 1;
        } else {
            result += GRID_EMPTY_CELL;
        }
    }

    return result;
};

export const collectEmptyCells = (field: string): number[] => {
    const emptyCells: number[] = [];

    for (let cellIndex = 0; cellIndex < GRID_CELL_COUNT; cellIndex += 1) {
        if (field.charAt(cellIndex) === GRID_EMPTY_CELL) {
            emptyCells.push(cellIndex);
        }
    }

    return emptyCells;
};

const getPositionBits = (length: number): number => {
    let bits = 0;
    let capacity = 1;

    while (capacity < length) {
        bits += 1;
        capacity *= 2;
    }

    return bits;
};

export const writeCellPositions = (out: BitOutputStream, emptyCells: number[], cellIndexes: number[], errorMessage: string): void => {
    for (const cellIndex of cellIndexes) {
        const position = emptyCells.indexOf(cellIndex);

        if (position === -1) {
            throw new Error(errorMessage);
        }

        const width = getPositionBits(emptyCells.length);

        if (width > 0) {
            out.write(position, width);
        }

        emptyCells.splice(position, 1);
    }
};

export const readCellPositions = (input: BitInputStream, emptyCells: number[], count: number, errorMessage: string): number[] => {
    const cellIndexes: number[] = [];

    for (let cellIndex = 0; cellIndex < count; cellIndex += 1) {
        const width = getPositionBits(emptyCells.length);
        const position = width > 0 ? input.read(width) : 0;

        if (position >= emptyCells.length) {
            throw new Error(errorMessage);
        }

        cellIndexes.push(emptyCells[position]);
        emptyCells.splice(position, 1);
    }

    return cellIndexes;
};
