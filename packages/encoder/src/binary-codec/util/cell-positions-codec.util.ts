import type { BitInputStream, BitOutputStream } from '@thi.ng/bitstream';

const getPositionBits = (length: number): number => {
    let bits = 0;
    let capacity = 1;

    while (capacity < length) {
        bits += 1;
        capacity *= 2;
    }

    return bits;
};

const write = (out: BitOutputStream, emptyCells: number[], cellIndexes: number[], errorMessage: string): void => {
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

const read = (input: BitInputStream, emptyCells: number[], count: number, errorMessage: string): number[] => {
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

export const cellPositionsCodec = { read, write } as const;
