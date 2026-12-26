import { clampToRange } from './clamp-to-range.util.ts';

import type { BitInputStream, BitOutputStream } from '@thi.ng/bitstream';

const LARGE_FLAG = 1;
const SMALL_FLAG = 0;
const FLAG_BITS = 1;

export const createVarintCodec = (smallBits: number, largeBits: number) => {
    const smallCapacity = 2 ** smallBits;
    const largeCapacity = 2 ** largeBits;

    const write = (out: BitOutputStream, value: number): void => {
        const safeValue = clampToRange(value, largeCapacity - 1);

        if (safeValue < smallCapacity) {
            out.write(SMALL_FLAG, FLAG_BITS);
            out.write(safeValue, smallBits);

            return;
        }

        out.write(LARGE_FLAG, FLAG_BITS);
        out.write(safeValue, largeBits);
    };

    const read = (input: BitInputStream): number => (input.read(FLAG_BITS) === LARGE_FLAG ? input.read(largeBits) : input.read(smallBits));

    return { read, write };
};
