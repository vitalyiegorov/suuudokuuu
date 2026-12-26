import { describe, expect, it } from 'bun:test';

import { getKeyDigit } from '../../src/board/util/get-key-digit.util.ts';

describe('getKeyDigit', () => {
    it.each([
        ['1', 1],
        ['5', 5],
        ['9', 9]
    ])('maps %s to %s', (key, digit) => {
        expect(getKeyDigit(key)).toBe(digit);
    });

    it.each(['0', '10', 'a', 'ArrowUp', ''])('returns null for %s', key => {
        expect(getKeyDigit(key)).toBeNull();
    });
});
