import { describe, expect, it } from 'bun:test';

import { getFieldClassName } from '../../src/board/util/get-field-class-name.util.ts';

describe('getFieldClassName', () => {
    it('returns the base class name without a custom class name', () => {
        expect(getFieldClassName('field-board')).toBe('field-board');
    });

    it('ignores an empty custom class name', () => {
        expect(getFieldClassName('field-board', '')).toBe('field-board');
    });

    it('appends a custom class name', () => {
        expect(getFieldClassName('field-board', 'embed')).toBe('field-board embed');
    });
});
