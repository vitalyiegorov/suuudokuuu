import { GRID_CELL_COUNT } from '../../@generic/constant/grid-cell-count.constant.ts';
import { GRID_EMPTY_CELL } from '../../@generic/constant/grid-empty-cell.constant.ts';

import { packedValuesCodec } from './packed-values-codec.util.ts';

import type { BitInputStream, BitOutputStream } from '@thi.ng/bitstream';

const write = (out: BitOutputStream, givens: string): void => {
    const values: number[] = [];

    for (let cellIndex = 0; cellIndex < GRID_CELL_COUNT; cellIndex += 1) {
        const char = givens.charAt(cellIndex);
        const isGiven = char !== GRID_EMPTY_CELL;

        out.write(isGiven ? 1 : 0, 1);

        if (isGiven) {
            values.push(parseInt(char, 10));
        }
    }

    packedValuesCodec.write(out, values);
};

const read = (input: BitInputStream): string => {
    const mask: boolean[] = [];

    for (let cellIndex = 0; cellIndex < GRID_CELL_COUNT; cellIndex += 1) {
        mask.push(input.read(1) === 1);
    }

    const values = packedValuesCodec.read(input, mask.filter(Boolean).length);

    return mask.map(isGiven => (isGiven ? values.shift() : null) ?? GRID_EMPTY_CELL).join('');
};

export const givensCodec = { read, write } as const;
