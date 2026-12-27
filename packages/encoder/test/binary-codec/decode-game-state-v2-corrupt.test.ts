import { describe, expect, it } from 'bun:test';

import { BitOutputStream } from '@thi.ng/bitstream';

import { BIT_ENCODING } from '../../src/@generic/constant/bit-encoding.constant.ts';
import { GRID_CELL_COUNT } from '../../src/@generic/constant/grid-cell-count.constant.ts';
import { CODEC_HEADER } from '../../src/binary-codec/constant/codec-header.constant.ts';
import { GAME_STATE_V2_FORMAT } from '../../src/binary-codec/constant/game-state-v2-format.constant.ts';
import { PACKED_VALUES_FORMAT } from '../../src/binary-codec/constant/packed-values-format.constant.ts';
import { base64urlCodec } from '../../src/binary-codec/util/base64url-codec.util.ts';
import { decodeGameStateV2 } from '../../src/binary-codec/util/decode-game-state-v2.util.ts';

const { encode: bytesToBase64url } = base64urlCodec;

const { reservedBits: CODEC_RESERVED_BITS, version: CODEC_VERSION, stepCountBits: STEP_COUNT_BITS } = GAME_STATE_V2_FORMAT;
const { versionBits: CODEC_VERSION_BITS, maxMistakesBits: MAX_MISTAKES_BITS } = CODEC_HEADER;
const { pairBits: VALUE_PAIR_BITS, tripletBits: VALUE_TRIPLET_BITS } = PACKED_VALUES_FORMAT;
const { valueBits: VALUE_BITS } = BIT_ENCODING;

const invalidPackedTriplet = 1023;
const invalidPackedPair = 127;
const invalidPackedSingle = 15;
const invalidStepCount = 127;
const invalidStepPosition = 127;
const positionBitsForEmptyGrid = 7;

const writeHeader = (out: BitOutputStream, isChallenge: boolean): void => {
    out.write(CODEC_VERSION, CODEC_VERSION_BITS);
    out.write(isChallenge ? 1 : 0, 1);
    out.write(0, CODEC_RESERVED_BITS);
    out.write(3, MAX_MISTAKES_BITS);
};

const writeGivensMask = (out: BitOutputStream, givenCount: number): void => {
    for (let cellIndex = 0; cellIndex < GRID_CELL_COUNT; cellIndex += 1) {
        out.write(cellIndex < givenCount ? 1 : 0, 1);
    }
};

const buildPayload = (writeBody: (out: BitOutputStream) => void): string => {
    const out = new BitOutputStream();

    writeBody(out);

    return bytesToBase64url(out.bytes());
};

describe('decodeGameStateV2 corrupt payloads', () => {
    describe('packed value guards', () => {
        it('should throw when a packed value triplet exceeds the base-9 range', () => {
            expect.assertions(1);

            const payload = buildPayload(out => {
                writeHeader(out, false);
                writeGivensMask(out, 3);
                out.write(invalidPackedTriplet, VALUE_TRIPLET_BITS);
            });

            expect(() => decodeGameStateV2(payload)).toThrow('Invalid packed cell values');
        });

        it('should throw when a trailing packed value pair exceeds the base-9 range', () => {
            expect.assertions(1);

            const payload = buildPayload(out => {
                writeHeader(out, false);
                writeGivensMask(out, 2);
                out.write(invalidPackedPair, VALUE_PAIR_BITS);
            });

            expect(() => decodeGameStateV2(payload)).toThrow('Invalid packed cell values');
        });

        it('should throw when a trailing single packed value exceeds the base-9 range', () => {
            expect.assertions(1);

            const payload = buildPayload(out => {
                writeHeader(out, false);
                writeGivensMask(out, 1);
                out.write(invalidPackedSingle, VALUE_BITS);
            });

            expect(() => decodeGameStateV2(payload)).toThrow('Invalid packed cell values');
        });
    });

    describe('solution step guards', () => {
        it('should throw when the step count exceeds the available empty cells', () => {
            expect.assertions(1);

            const payload = buildPayload(out => {
                writeHeader(out, true);
                writeGivensMask(out, 0);
                out.write(invalidStepCount, STEP_COUNT_BITS);
            });

            expect(() => decodeGameStateV2(payload)).toThrow('Invalid solution step count');
        });

        it('should throw when a step position falls outside the empty cells', () => {
            expect.assertions(1);

            const payload = buildPayload(out => {
                writeHeader(out, true);
                writeGivensMask(out, 0);
                out.write(1, STEP_COUNT_BITS);
                out.write(invalidStepPosition, positionBitsForEmptyGrid);
            });

            expect(() => decodeGameStateV2(payload)).toThrow('Invalid cell position');
        });
    });
});
