import { describe, expect, it } from 'bun:test';

import { TimelineEventKindEnum } from '../../src/@generic/enum/timeline-event-kind.enum.ts';
import { GameStateBinaryCodecV3 } from '../../src/binary-codec/class/game-state-binary-codec-v3.class.ts';
import { buildChallengeState } from '../@generic/util/build-challenge-state.util.ts';

import type { EncodableGameStateInterface } from '../../src/@generic/interface/encodable-game-state.interface.ts';

const timelineEvents = [2, 3, 5].map((cellIndex, index) => ({
    kind: TimelineEventKindEnum.Cell,
    cellIndex,
    value: index + 1,
    ts: 4
}));

const buildChallenge = (overrides: Partial<EncodableGameStateInterface>): EncodableGameStateInterface =>
    buildChallengeState({ timelineEvents, pencilCount: 2, screenshotCount: 1, rating: 96, difficulty: 6, ...overrides });

describe('GameStateBinaryCodecV3 hint trailer', () => {
    const codec = new GameStateBinaryCodecV3();

    it('should round-trip hint flags alongside techniques', () => {
        expect.assertions(2);

        const decoded = codec.decode(codec.encode(buildChallenge({ techniques: [2, 25, 0], hints: [false, true, true] })));

        expect(decoded.hints).toStrictEqual([false, true, true]);
        expect(decoded.techniques).toStrictEqual([2, 25, 0]);
    });

    it('should not write a hint trailer when no flag is true', () => {
        expect.assertions(2);

        const withoutHints = codec.encode(buildChallenge({ techniques: [2, 25, 0] }));
        const withFalseHints = codec.encode(buildChallenge({ techniques: [2, 25, 0], hints: [false, false, false] }));

        expect(withFalseHints).toBe(withoutHints);
        expect(codec.decode(withFalseHints).hints).toBeNull();
    });

    it('should report null hints when the payload has no technique trailer', () => {
        expect.assertions(1);

        const decoded = codec.decode(codec.encode(buildChallenge({ hints: [true, true, true] })));

        expect(decoded.hints).toBeNull();
    });

    it('should leave decoded techniques identical for readers that ignore hints', () => {
        expect.assertions(1);

        const withHints = codec.decode(codec.encode(buildChallenge({ techniques: [1, 2, 3], hints: [true, false, true] })));
        const withoutHints = codec.decode(codec.encode(buildChallenge({ techniques: [1, 2, 3] })));

        expect({ ...withHints, hints: null }).toStrictEqual<object>(withoutHints);
    });
});
