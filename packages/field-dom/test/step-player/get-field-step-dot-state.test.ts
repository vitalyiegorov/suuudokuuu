import { describe, expect, it } from 'bun:test';

import { getFieldStepDotState } from '../../src/step-player/util/get-field-step-dot-state.util.ts';

describe('getFieldStepDotState', () => {
    it('marks the current dot as active', () => {
        expect(getFieldStepDotState(2, 2)).toBe('active');
    });

    it('marks passed dots as done', () => {
        expect(getFieldStepDotState(0, 2)).toBe('done');
    });

    it('marks upcoming dots as pending', () => {
        expect(getFieldStepDotState(3, 2)).toBe('pending');
    });
});
