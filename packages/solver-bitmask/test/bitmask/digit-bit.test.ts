import { describe, expect, it } from 'bun:test';

import { GRID_SIZE } from '@suuudokuuu/solver-core';

import { bitForDigit } from '../../src/bitmask/util/bit-for-digit.util.ts';
import { digitForBit } from '../../src/bitmask/util/digit-for-bit.util.ts';

describe('digit-bit conversions', () => {
    it('round-trips every digit from one through nine', () => {
        for (let digit = 1; digit <= GRID_SIZE; digit += 1) {
            expect(digitForBit(bitForDigit(digit))).toBe(digit);
        }
    });

    it('encodes digit one as the lowest bit', () => {
        expect(bitForDigit(1)).toBe(1);
    });

    it('encodes digit nine as the highest bit of the nine-bit mask', () => {
        const highestBitPosition = GRID_SIZE - 1;

        expect(bitForDigit(GRID_SIZE)).toBe(2 ** highestBitPosition);
    });
});
