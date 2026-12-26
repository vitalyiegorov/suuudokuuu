import { isDefined } from '@rnw-community/shared';

import { BIT_ENCODING } from '../../@generic/constant/bit-encoding.constant.ts';
import { isValidCellValue } from '../../@generic/util/is-valid-cell-value.util.ts';
import { PACKED_VALUES_FORMAT } from '../constant/packed-values-format.constant.ts';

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

    for (let index = 0; index < values.length; index += VALUE_TRIPLET_SIZE) {
        const first = values[index] ?? 1;
        const second = values[index + 1];
        const third = values[index + 2];

        if (isDefined(second) && isDefined(third)) {
            out.write((first - 1) * VALUE_BASE_SQUARED + (second - 1) * VALUE_BASE + (third - 1), PACKED_VALUES_FORMAT.tripletBits);
        } else if (isDefined(second)) {
            out.write((first - 1) * VALUE_BASE + (second - 1), PACKED_VALUES_FORMAT.pairBits);
        } else {
            out.write(first - 1, BIT_ENCODING.valueBits);
        }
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
        const packed = input.read(BIT_ENCODING.valueBits);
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
