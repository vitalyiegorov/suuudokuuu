import { GRID_CELL_COUNT, formatGridString } from '@suuudokuuu/solver-core';

import { decodeCorpusRating } from './decode-corpus-rating.util.ts';

import type { DecodedCorpusRecordInterface } from '../interface/decoded-corpus-record.interface.ts';

const POSITION_MASK_BYTE_COUNT = 11;
const BITS_PER_BYTE = 8;
const NIBBLE_BIT_WIDTH = 4;
const NIBBLE_MASK = 0xf;

const collectGivenCells = (record: Uint8Array): number[] => {
    const givenCells: number[] = [];

    for (let cell = 0; cell < GRID_CELL_COUNT; cell += 1) {
        const positionByte = record[Math.floor(cell / BITS_PER_BYTE)] ?? 0;
        const isGivenCell = (positionByte & (1 << (cell % BITS_PER_BYTE))) !== 0;

        if (isGivenCell) {
            givenCells.push(cell);
        }
    }

    return givenCells;
};

const readGivenValue = (record: Uint8Array, givenIndex: number): number => {
    const valueByte = record[POSITION_MASK_BYTE_COUNT + Math.floor(givenIndex / 2)] ?? 0;
    const isLowNibble = givenIndex % 2 === 0;

    return isLowNibble ? valueByte & NIBBLE_MASK : (valueByte >> NIBBLE_BIT_WIDTH) & NIBBLE_MASK;
};

export const decodeHellCorpusRecord = (record: Uint8Array, recordBytes: number): DecodedCorpusRecordInterface => {
    const grid = new Uint8Array(GRID_CELL_COUNT);
    const givenCells = collectGivenCells(record);

    givenCells.forEach((cell, givenIndex) => {
        grid[cell] = readGivenValue(record, givenIndex);
    });

    const { rating, isCeiling } = decodeCorpusRating(record[recordBytes - 1] ?? 0);

    return {
        puzzle: formatGridString(grid),
        rating,
        isCeiling
    };
};
