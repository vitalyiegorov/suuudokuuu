import { AGGREGATE_TRAILER_FORMAT } from '../../../src/@generic/constants/aggregate-trailer-format.constant';
import { CODEC_HEADER } from '../../../src/@generic/constants/codec-header.constant';
import { GAME_STATE_V3_FORMAT } from '../../../src/@generic/constants/game-state-v3-format.constant';
import { GRID_CELL_COUNT } from '../../../src/@generic/constants/grid-cell-count.constant';
import { GRID_EMPTY_CELL } from '../../../src/@generic/constants/grid-empty-cell.constant';
import { METADATA_TRAILER_FORMAT } from '../../../src/@generic/constants/metadata-trailer-format.constant';
import { TIMELINE_EVENTS_FORMAT } from '../../../src/@generic/constants/timeline-events-format.constant';
import { givens } from '../../fixtures';
/* oxlint-disable no-magic-numbers */
import { describe, expect, it } from 'bun:test';

import { BitOutputStream } from '@thi.ng/bitstream';

import { emptyFn } from '@rnw-community/shared';

import { BYTE_BITS } from '../../../src/@generic/constants/byte-bits.constant';
import { SharedPayloadKindEnum } from '../../../src/@generic/enums/shared-payload-kind.enum';
import { TimelineEventKindEnum } from '../../../src/@generic/enums/timeline-event-kind.enum';
import { base64urlCodec } from '../../../src/@generic/utils/base64url-codec.util';
import { givensCodec } from '../../../src/@generic/utils/givens-codec.util';
import { hasNonCellEvents } from '../../../src/@generic/utils/has-non-cell-events.util';
import { metadataTrailerCodec } from '../../../src/@generic/utils/metadata-trailer-codec.util';
import { timelineEventsCodec } from '../../../src/@generic/utils/timeline-events-codec.util';
import { GameStateBinaryCodecV3 } from '../../../src/game-state-binary-codec/classes/game-state-binary-codec-v3';

import type { EncodableGameStateInterface } from '../../../src/@generic/interfaces/encodable-game-state.interface';
import type { TimelineEventInterface } from '../../../src/@generic/interfaces/timeline-event.interface';

const { encode: bytesToBase64url } = base64urlCodec;
const { write: writeGivens } = givensCodec;
const { write: writeMetadataTrailer } = metadataTrailerCodec;
const { write: writeTimelineEvents } = timelineEventsCodec;

const { minBits: AGGREGATE_TRAILER_MIN_BITS } = AGGREGATE_TRAILER_FORMAT;
const { versionBits: CODEC_VERSION_BITS, maxMistakesBits: MAX_MISTAKES_BITS } = CODEC_HEADER;
const {
    version: CODEC_VERSION_V3,
    hasTagStreamBits: HAS_TAG_STREAM_BITS,
    isChallengeRunBits: IS_CHALLENGE_RUN_BITS,
    payloadKindBits: PAYLOAD_KIND_BITS
} = GAME_STATE_V3_FORMAT;
const {
    difficultyCodeBits: DIFFICULTY_CODE_BITS,
    difficultyCodeMax: DIFFICULTY_CODE_MAX,
    v1Bits: METADATA_TRAILER_V1_BITS,
    v2Bits: METADATA_TRAILER_V2_BITS,
    versionBits: METADATA_TRAILER_VERSION_BITS,
    versionV1: METADATA_TRAILER_VERSION_V1,
    ratingValueMax: RATING_VALUE_MAX
} = METADATA_TRAILER_FORMAT;
const { countBits: EVENT_COUNT_BITS } = TIMELINE_EVENTS_FORMAT;

const buildMarkerEvents = (count: number): TimelineEventInterface[] =>
    Array.from({ length: count }, () => ({ kind: TimelineEventKindEnum.AutoCandidates, ts: 3 }));

const buildChallenge = (overrides: Partial<EncodableGameStateInterface>): EncodableGameStateInterface => ({
    field: givens,
    timelineEvents: [],
    kind: SharedPayloadKindEnum.Challenge,
    maxMistakes: 3,
    isChallengeRun: true,
    score: 0,
    candidates: {},
    anchorSeconds: 0,
    pencilCount: null,
    screenshotCount: null,
    rating: 0,
    isRatingCeiling: false,
    difficulty: null,
    ...overrides
});

const buildFieldWithGivenCount = (givenCount: number): string => {
    let field = '';

    for (let cellIndex = 0; cellIndex < GRID_CELL_COUNT; cellIndex += 1) {
        field += cellIndex < givenCount ? '1' : GRID_EMPTY_CELL;
    }

    return field;
};

const writeLegacyDifficultyTrailer = (out: BitOutputStream, difficultyCode: number): void => {
    out.write(METADATA_TRAILER_VERSION_V1, METADATA_TRAILER_VERSION_BITS);
    out.write(difficultyCode, DIFFICULTY_CODE_BITS);
};

const measureRemainingBitsAtAggregateTrailerStart = (givenCount: number, writeTrailer: (out: BitOutputStream) => void): number => {
    const out = new BitOutputStream();

    writeGivens(out, buildFieldWithGivenCount(givenCount));
    out.write(0, EVENT_COUNT_BITS);
    const positionBeforeAggregateTrailer = out.position;

    writeTrailer(out);

    return out.bytes().length * BYTE_BITS - positionBeforeAggregateTrailer;
};

const writeCombinedTrailer = (out: BitOutputStream): void => void writeMetadataTrailer(out, 87, true, 5);

const findGivenCountForRemainingBits = (targetRemainingBits: number): number => {
    for (let givenCount = 0; givenCount <= GRID_CELL_COUNT; givenCount += 1) {
        if (measureRemainingBitsAtAggregateTrailerStart(givenCount, writeCombinedTrailer) === targetRemainingBits) {
            return givenCount;
        }
    }

    throw new Error('No given count reaches the requested bit alignment');
};

const buildChallengePayload = (timelineEvents: TimelineEventInterface[], writeTrailer: (out: BitOutputStream) => void): string => {
    const hasTagStream = hasNonCellEvents(timelineEvents);
    const out = new BitOutputStream();

    out.write(CODEC_VERSION_V3, CODEC_VERSION_BITS);
    out.write(SharedPayloadKindEnum.Challenge, PAYLOAD_KIND_BITS);
    out.write(hasTagStream ? 1 : 0, HAS_TAG_STREAM_BITS);
    out.write(0, IS_CHALLENGE_RUN_BITS);
    out.write(3, MAX_MISTAKES_BITS);
    writeGivens(out, givens);
    writeTimelineEvents(out, givens, timelineEvents, hasTagStream);
    writeTrailer(out);

    return bytesToBase64url(out.bytes());
};

describe('GameStateBinaryCodecV3 metadata trailer', () => {
    const codec = new GameStateBinaryCodecV3();

    it('should round-trip a known rating and difficulty', () => {
        expect.assertions(3);

        const decoded = codec.decode(codec.encode(buildChallenge({ rating: 68, isRatingCeiling: false, difficulty: 4 })));

        expect(decoded.rating).toBe(68);
        expect(decoded.isRatingCeiling).toBe(false);
        expect(decoded.difficulty).toBe(4);
    });

    it('should round-trip the ceiling flag', () => {
        expect.assertions(1);

        const decoded = codec.decode(codec.encode(buildChallenge({ rating: 100, isRatingCeiling: true })));

        expect(decoded.isRatingCeiling).toBe(true);
    });

    it('should keep the unknown sentinel as a genuine decode result, not an error', () => {
        expect.assertions(3);

        const decoded = codec.decode(codec.encode(buildChallenge({ rating: 0, isRatingCeiling: false, difficulty: null })));

        expect(decoded.rating).toBe(0);
        expect(decoded.isRatingCeiling).toBe(false);
        expect(decoded.difficulty).toBeNull();
    });

    it('should clamp a rating above the encodable ceiling', () => {
        expect.assertions(1);

        const decoded = codec.decode(codec.encode(buildChallenge({ rating: RATING_VALUE_MAX + 50 })));

        expect(decoded.rating).toBe(RATING_VALUE_MAX);
    });

    it('should report an unknown difficulty for a code above the encodable ceiling', () => {
        expect.assertions(1);

        const decoded = codec.decode(codec.encode(buildChallenge({ difficulty: DIFFICULTY_CODE_MAX + 1 })));

        expect(decoded.difficulty).toBeNull();
    });

    it('should carry rating and difficulty on puzzle payloads, unlike the aggregate trailer', () => {
        expect.assertions(3);

        const puzzle = {
            ...buildChallenge({ rating: 54, isRatingCeiling: true, difficulty: 2 }),
            kind: SharedPayloadKindEnum.Puzzle,
            isChallengeRun: false
        };
        const decoded = codec.decode(codec.encode(puzzle));

        expect(decoded.rating).toBe(54);
        expect(decoded.isRatingCeiling).toBe(true);
        expect(decoded.difficulty).toBe(2);
    });

    it('should report the unknown rating, difficulty, and aggregate counts for a pre-change payload at every bit alignment', () => {
        expect.assertions(45);

        for (let eventCount = 0; eventCount < 9; eventCount += 1) {
            const decoded = codec.decode(buildChallengePayload(buildMarkerEvents(eventCount), emptyFn));

            expect(decoded.rating).toBe(0);
            expect(decoded.isRatingCeiling).toBe(false);
            expect(decoded.difficulty).toBeNull();
            expect(decoded.pencilCount).toBeNull();
            expect(decoded.screenshotCount).toBeNull();
        }
    });
});

describe('GameStateBinaryCodecV3 metadata trailer vs aggregate trailer decode ambiguity', () => {
    const codec = new GameStateBinaryCodecV3();

    it('should exercise the exact remaining-bits collision the aggregate guard used to misparse', () => {
        expect.assertions(1);

        const collidingGivenCount = findGivenCountForRemainingBits(AGGREGATE_TRAILER_MIN_BITS);

        expect(measureRemainingBitsAtAggregateTrailerStart(collidingGivenCount, writeCombinedTrailer)).toBe(AGGREGATE_TRAILER_MIN_BITS);
    });

    it('should never leave a v2.4.x difficulty trailer enough bits to look like an aggregate trailer', () => {
        expect.assertions(GRID_CELL_COUNT + 1);

        for (let givenCount = 0; givenCount <= GRID_CELL_COUNT; givenCount += 1) {
            const remainingBits = measureRemainingBitsAtAggregateTrailerStart(givenCount, out => void writeLegacyDifficultyTrailer(out, 5));

            expect(remainingBits).toBeLessThanOrEqual(METADATA_TRAILER_V1_BITS + BYTE_BITS - 1);
        }
    });

    it('should decode a v2.4.x difficulty-only trailer with an unknown rating at every bit alignment', () => {
        expect.assertions(45);

        for (let eventCount = 0; eventCount < 9; eventCount += 1) {
            const payload = buildChallengePayload(buildMarkerEvents(eventCount), out => void writeLegacyDifficultyTrailer(out, 5));
            const decoded = codec.decode(payload);

            expect(decoded.difficulty).toBe(5);
            expect(decoded.rating).toBe(0);
            expect(decoded.isRatingCeiling).toBe(false);
            expect(decoded.pencilCount).toBeNull();
            expect(decoded.screenshotCount).toBeNull();
        }
    });

    it('should decode null aggregate counts and the real rating at every rating-trailer bit alignment, including the collision case', () => {
        expect.assertions((AGGREGATE_TRAILER_MIN_BITS - METADATA_TRAILER_V2_BITS + 1) * 3);

        for (let remainingBits = METADATA_TRAILER_V2_BITS; remainingBits <= AGGREGATE_TRAILER_MIN_BITS; remainingBits += 1) {
            const givenCount = findGivenCountForRemainingBits(remainingBits);
            const decoded = codec.decode(
                codec.encode(
                    buildChallenge({
                        field: buildFieldWithGivenCount(givenCount),
                        pencilCount: null,
                        screenshotCount: null,
                        rating: 87,
                        isRatingCeiling: true,
                        difficulty: 5
                    })
                )
            );

            expect(decoded.pencilCount).toBeNull();
            expect(decoded.screenshotCount).toBeNull();
            expect(decoded.rating).toBe(87);
        }
    });
});
