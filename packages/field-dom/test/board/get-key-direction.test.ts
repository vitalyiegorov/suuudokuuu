import { describe, expect, it } from 'bun:test';

import { getKeyDirection } from '../../src/board/util/get-key-direction.util.ts';

describe('getKeyDirection', () => {
    it.each([
        ['ArrowUp', 'up'],
        ['ArrowDown', 'down'],
        ['ArrowLeft', 'left'],
        ['ArrowRight', 'right']
    ])('maps %s to %s', (key, direction) => {
        expect(getKeyDirection(key)).toBe<unknown>(direction);
    });

    it.each(['Enter', 'w', 'Tab', '1'])('returns null for %s', key => {
        expect(getKeyDirection(key)).toBeNull();
    });
});
