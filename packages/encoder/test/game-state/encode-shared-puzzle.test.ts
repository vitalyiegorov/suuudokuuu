import { describe, expect, it } from 'bun:test';

import { SharedPayloadKindEnum } from '../../src/@generic/enum/shared-payload-kind.enum.ts';
import { GameStateSerializer } from '../../src/game-state/class/game-state-serializer.class.ts';
import { encodeSharedPuzzle } from '../../src/game-state/util/encode-shared-puzzle.util.ts';
import { givens } from '../@generic/constant/givens.constant.ts';

describe('encodeSharedPuzzle', () => {
    it('should encode a puzzle payload that decodes back to the givens, difficulty and rating', () => {
        expect.assertions(6);

        const decoded = new GameStateSerializer().decodeState(
            encodeSharedPuzzle({ field: givens, rating: 4.5, isRatingCeiling: true, difficulty: 2 })
        );

        expect(decoded.field).toBe(givens);
        expect(decoded.kind).toBe(SharedPayloadKindEnum.Puzzle);
        expect(decoded.difficulty).toBe(2);
        expect(decoded.rating).toBe(45);
        expect(decoded.isRatingCeiling).toBe(true);
        expect(decoded.timelineEvents).toStrictEqual([]);
    });
});
