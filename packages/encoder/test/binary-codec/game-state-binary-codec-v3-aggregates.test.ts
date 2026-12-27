import { describe, expect, it } from 'bun:test';

import { SharedPayloadKindEnum } from '../../src/@generic/enum/shared-payload-kind.enum.ts';
import { GameStateBinaryCodecV3 } from '../../src/binary-codec/class/game-state-binary-codec-v3.class.ts';
import { AGGREGATE_TRAILER_FORMAT } from '../../src/binary-codec/constant/aggregate-trailer-format.constant.ts';
import { buildChallengeState } from '../@generic/util/build-challenge-state.util.ts';
import { buildMarkerEvents } from '../@generic/util/build-marker-events.util.ts';

const { countLargeBits: AGGREGATE_COUNT_LARGE_BITS } = AGGREGATE_TRAILER_FORMAT;

describe('GameStateBinaryCodecV3 aggregate trailer', () => {
    const codec = new GameStateBinaryCodecV3();

    it('should round-trip pencil and screenshot counts', () => {
        expect.assertions(2);

        const decoded = codec.decode(codec.encode(buildChallengeState({ pencilCount: 17, screenshotCount: 4 })));

        expect(decoded.pencilCount).toBe(17);
        expect(decoded.screenshotCount).toBe(4);
    });

    it('should keep a genuine zero distinguishable from an unknown count', () => {
        expect.assertions(2);

        const decoded = codec.decode(codec.encode(buildChallengeState({ pencilCount: 0, screenshotCount: 0 })));

        expect(decoded.pencilCount).toBe(0);
        expect(decoded.screenshotCount).toBe(0);
    });

    it('should clamp counts above the large varint ceiling', () => {
        expect.assertions(1);

        const decoded = codec.decode(codec.encode(buildChallengeState({ pencilCount: 2 ** AGGREGATE_COUNT_LARGE_BITS })));

        expect(decoded.pencilCount).toBe(2 ** AGGREGATE_COUNT_LARGE_BITS - 1);
    });

    it('should omit the trailer and report unknown counts when the producer has none', () => {
        expect.assertions(2);

        const decoded = codec.decode(codec.encode(buildChallengeState({ pencilCount: null, screenshotCount: null })));

        expect(decoded.pencilCount).toBeNull();
        expect(decoded.screenshotCount).toBeNull();
    });

    it('should report unknown counts for a trailerless payload at every bit alignment', () => {
        expect.assertions(18);

        for (let eventCount = 0; eventCount < 9; eventCount += 1) {
            const trailerless = buildChallengeState({
                pencilCount: null,
                screenshotCount: null,
                timelineEvents: buildMarkerEvents(eventCount)
            });
            const decoded = codec.decode(codec.encode(trailerless));

            expect(decoded.pencilCount).toBeNull();
            expect(decoded.screenshotCount).toBeNull();
        }
    });

    it('should leave every pre-trailer field untouched when the trailer is present', () => {
        expect.assertions(1);

        const timelineEvents = buildMarkerEvents(5);
        const withTrailer = codec.decode(codec.encode(buildChallengeState({ pencilCount: 9, screenshotCount: 2, timelineEvents })));
        const withoutTrailer = codec.decode(
            codec.encode(buildChallengeState({ pencilCount: null, screenshotCount: null, timelineEvents }))
        );

        expect({ ...withTrailer, pencilCount: null, screenshotCount: null }).toStrictEqual<object>(withoutTrailer);
    });

    it('should keep puzzle payloads byte-identical regardless of known counts', () => {
        expect.assertions(2);

        const puzzle = { ...buildChallengeState({}), kind: SharedPayloadKindEnum.Puzzle, isChallengeRun: false };
        const withCounts = codec.encode({ ...puzzle, pencilCount: 12, screenshotCount: 3 });
        const withoutCounts = codec.encode({ ...puzzle, pencilCount: null, screenshotCount: null });

        expect(withCounts).toBe(withoutCounts);
        expect(codec.decode(withCounts).pencilCount).toBeNull();
    });

    it('should carry the trailer on handoff payloads after the handoff extras', () => {
        expect.assertions(3);

        const handoff = {
            ...buildChallengeState({}),
            kind: SharedPayloadKindEnum.Handoff,
            score: 4820,
            candidates: { 40: [1, 4, 7] },
            anchorSeconds: 1800000000,
            pencilCount: 6,
            screenshotCount: 1
        };
        const decoded = codec.decode(codec.encode(handoff));

        expect(decoded.score).toBe(4820);
        expect(decoded.pencilCount).toBe(6);
        expect(decoded.screenshotCount).toBe(1);
    });
});
