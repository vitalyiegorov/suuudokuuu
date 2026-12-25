import { describe, expect, it } from 'bun:test';

import { CODEC_HEADER } from '../../../src/@generic/constants/codec-header.constant';
import { GAME_STATE_V3_FORMAT } from '../../../src/@generic/constants/game-state-v3-format.constant';
import { GRID_CELL_COUNT } from '../../../src/@generic/constants/grid-cell-count.constant';
import { METADATA_TRAILER_FORMAT } from '../../../src/@generic/constants/metadata-trailer-format.constant';
import { TIMELINE_EVENTS_FORMAT } from '../../../src/@generic/constants/timeline-events-format.constant';

/* oxlint-disable no-magic-numbers */
import { BitOutputStream } from '@thi.ng/bitstream';

import { SharedPayloadKindEnum } from '../../../src/@generic/enums/shared-payload-kind.enum';
import { base64urlCodec } from '../../../src/@generic/utils/base64url-codec.util';
import { GameStateBinaryCodecV3 } from '../../../src/game-state-binary-codec/classes/game-state-binary-codec-v3';

const { encode: bytesToBase64url } = base64urlCodec;

const { versionBits: CODEC_VERSION_BITS, maxMistakesBits: MAX_MISTAKES_BITS } = CODEC_HEADER;
const {
    version: CODEC_VERSION_V3,
    hasTagStreamBits: HAS_TAG_STREAM_BITS,
    isChallengeRunBits: IS_CHALLENGE_RUN_BITS,
    payloadKindBits: PAYLOAD_KIND_BITS
} = GAME_STATE_V3_FORMAT;
const {
    difficultyCodeBits: DIFFICULTY_CODE_BITS,
    versionBits: METADATA_TRAILER_VERSION_BITS,
    versionV2: METADATA_TRAILER_VERSION_V2,
    ratingCeilingFlagBits: RATING_CEILING_FLAG_BITS,
    ratingValueBits: RATING_VALUE_BITS
} = METADATA_TRAILER_FORMAT;
const { countBits: EVENT_COUNT_BITS, tagCellFlagBits: TAG_CELL_FLAG_BITS, tagSubcodeBits: TAG_SUBCODE_BITS } = TIMELINE_EVENTS_FORMAT;

const unsupportedPayloadKind = 3;
const unsupportedEventSubcode = 15;
const impossibleEventCount = 1023;
const legacyVersion = 2;

const writeHeader = (out: BitOutputStream, kind: number, hasTagStream: boolean): void => {
    out.write(CODEC_VERSION_V3, CODEC_VERSION_BITS);
    out.write(kind, PAYLOAD_KIND_BITS);
    out.write(hasTagStream ? 1 : 0, HAS_TAG_STREAM_BITS);
    out.write(0, IS_CHALLENGE_RUN_BITS);
    out.write(3, MAX_MISTAKES_BITS);
};

const writeEmptyGivensMask = (out: BitOutputStream): void => {
    for (let cellIndex = 0; cellIndex < GRID_CELL_COUNT; cellIndex += 1) {
        out.write(0, 1);
    }
};

const buildPayload = (writeBody: (out: BitOutputStream) => void): string => {
    const out = new BitOutputStream();

    writeBody(out);

    return bytesToBase64url(out.bytes());
};

describe('GameStateBinaryCodecV3 corrupt payloads', () => {
    const codec = new GameStateBinaryCodecV3();

    it('should throw for a version it does not understand', () => {
        expect.assertions(1);

        const payload = buildPayload(out => {
            out.write(legacyVersion, CODEC_VERSION_BITS);
            out.write(SharedPayloadKindEnum.Puzzle, PAYLOAD_KIND_BITS);
        });

        expect(() => codec.decode(payload)).toThrow('Unsupported game state version');
    });

    it('should throw for an unknown payload kind', () => {
        expect.assertions(1);

        const payload = buildPayload(out => void writeHeader(out, unsupportedPayloadKind, false));

        expect(() => codec.decode(payload)).toThrow('Unsupported shared payload kind');
    });

    it('should throw for an unknown event kind subcode', () => {
        expect.assertions(1);

        const payload = buildPayload(out => {
            writeHeader(out, SharedPayloadKindEnum.Challenge, true);
            writeEmptyGivensMask(out);
            out.write(1, EVENT_COUNT_BITS);
            out.write(1, TAG_CELL_FLAG_BITS);
            out.write(unsupportedEventSubcode, TAG_SUBCODE_BITS);
        });

        expect(() => codec.decode(payload)).toThrow('Unsupported timeline event kind');
    });

    it('should throw when more cell events are claimed than the grid can hold', () => {
        expect.assertions(1);

        const payload = buildPayload(out => {
            writeHeader(out, SharedPayloadKindEnum.Challenge, false);
            writeEmptyGivensMask(out);
            out.write(impossibleEventCount, EVENT_COUNT_BITS);
        });

        expect(() => codec.decode(payload)).toThrow('Invalid timeline cell event count');
    });

    it('should throw when a cell event position falls outside the empty cells', () => {
        expect.assertions(1);

        const payload = buildPayload(out => {
            writeHeader(out, SharedPayloadKindEnum.Challenge, false);
            writeEmptyGivensMask(out);
            out.write(1, EVENT_COUNT_BITS);
            out.write(127, 7);
        });

        expect(() => codec.decode(payload)).toThrow('Invalid timeline cell event position');
    });

    it('should throw for a base64url payload with an invalid character', () => {
        expect.assertions(1);

        expect(() => codec.decode('not valid!')).toThrow('Invalid base64url character');
    });

    it('should degrade to the unknown rating sentinel for a truncated metadata trailer', () => {
        expect.assertions(3);

        const payload = buildPayload(out => {
            writeHeader(out, SharedPayloadKindEnum.Challenge, false);
            writeEmptyGivensMask(out);
            out.write(0, EVENT_COUNT_BITS);
            out.write(METADATA_TRAILER_VERSION_V2, METADATA_TRAILER_VERSION_BITS);
        });
        const decoded = codec.decode(payload);

        expect(decoded.rating).toBe(0);
        expect(decoded.isRatingCeiling).toBe(false);
        expect(decoded.difficulty).toBeNull();
    });

    it('should degrade to the unknown rating sentinel for an unrecognised metadata trailer version', () => {
        expect.assertions(3);

        const payload = buildPayload(out => {
            writeHeader(out, SharedPayloadKindEnum.Challenge, false);
            writeEmptyGivensMask(out);
            out.write(0, EVENT_COUNT_BITS);
            out.write(METADATA_TRAILER_VERSION_V2 + 1, METADATA_TRAILER_VERSION_BITS);
            out.write(45, RATING_VALUE_BITS);
            out.write(1, RATING_CEILING_FLAG_BITS);
            out.write(4, DIFFICULTY_CODE_BITS);
        });
        const decoded = codec.decode(payload);

        expect(decoded.rating).toBe(0);
        expect(decoded.isRatingCeiling).toBe(false);
        expect(decoded.difficulty).toBeNull();
    });
});

describe('absolute cell payload validation', () => {
    const codec = new GameStateBinaryCodecV3();

    it.each([
        [81, 1],
        [127, 9],
        [0, 10],
        [80, 16]
    ])('rejects tagged cell index %s and value %s', (cellIndex, value) => {
        const payload = buildPayload(out => {
            writeHeader(out, SharedPayloadKindEnum.Challenge, true);
            writeEmptyGivensMask(out);
            out.write(1, EVENT_COUNT_BITS);
            out.write(1, TAG_CELL_FLAG_BITS);
            out.write(0, TAG_SUBCODE_BITS);
            out.write(0, 7);
            out.write(cellIndex, 7);
            out.write(value - 1, 4);
        });

        expect(() => codec.decode(payload)).toThrow('Invalid timeline cell payload');
    });

    it('rejects an out of range candidate index', () => {
        const payload = buildPayload(out => {
            writeHeader(out, SharedPayloadKindEnum.Handoff, false);
            writeEmptyGivensMask(out);
            out.write(0, EVENT_COUNT_BITS);
            out.write(0, 13);
            out.write(1, 7);
            out.write(81, 7);
            out.write(1, 9);
        });

        expect(() => codec.decode(payload)).toThrow('Invalid candidate cell index');
    });
});
