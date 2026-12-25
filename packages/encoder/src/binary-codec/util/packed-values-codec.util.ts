import { isValidCellValue } from '../../@generic/util/is-valid-cell-value.util';
import { PACKED_VALUES_FORMAT } from '../constant/packed-values-format.constant';
import { SOLUTION_STEP_FORMAT } from '../constant/solution-step-format.constant';

import type { BitInputStream, BitOutputStream } from '@thi.ng/bitstream';

const VALUE_BASE = 9;
const VALUE_BASE_SQUARED = VALUE_BASE * VALUE_BASE;
const VALUE_BASE_CUBED = VALUE_BASE * VALUE_BASE * VALUE_BASE;
const VALUE_TRIPLET_SIZE = 3;
const VALUE_PAIR_SIZE = 2;

const write = (out: BitOutputStream, values: number[]): void => {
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

const read = (input: BitInputStream, count: number): number[] => {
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

export const packedValuesCodec = { read, write } as const;
