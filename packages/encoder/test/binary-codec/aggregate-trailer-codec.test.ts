import { describe, expect, it } from 'bun:test';

import { BitInputStream, BitOutputStream } from '@thi.ng/bitstream';

import { AGGREGATE_TRAILER_FORMAT } from '../../src/binary-codec/constant/aggregate-trailer-format.constant.ts';
import { aggregateTrailerCodec } from '../../src/binary-codec/util/aggregate-trailer-codec.util.ts';
import { createVarintCodec } from '../../src/binary-codec/util/create-varint-codec.util.ts';

const { read: readAggregateTrailer, write: writeAggregateTrailer } = aggregateTrailerCodec;

const {
    countLargeBits: AGGREGATE_COUNT_LARGE_BITS,
    countSmallBits: AGGREGATE_COUNT_SMALL_BITS,
    versionBits: AGGREGATE_TRAILER_VERSION_BITS,
    versionV1: AGGREGATE_TRAILER_VERSION_V1
} = AGGREGATE_TRAILER_FORMAT;

const countCodec = createVarintCodec(AGGREGATE_COUNT_SMALL_BITS, AGGREGATE_COUNT_LARGE_BITS);
const UNKNOWN_TRAILER_VERSION = AGGREGATE_TRAILER_VERSION_V1 + 1;

const toInputStream = (out: BitOutputStream): BitInputStream => new BitInputStream(out.bytes());

describe('aggregate trailer codec', () => {
    it('should round-trip both counts', () => {
        expect.assertions(1);

        const out = new BitOutputStream();

        writeAggregateTrailer(out, 21, 4);

        expect(readAggregateTrailer(toInputStream(out))).toStrictEqual({ pencilCount: 21, screenshotCount: 4 });
    });

    it('should report unknown counts when fewer bits remain than a trailer needs', () => {
        expect.assertions(1);

        const out = new BitOutputStream();

        out.write(AGGREGATE_TRAILER_VERSION_V1, AGGREGATE_TRAILER_VERSION_BITS);

        expect(readAggregateTrailer(toInputStream(out))).toStrictEqual({ pencilCount: null, screenshotCount: null });
    });

    it('should ignore a trailer version it does not recognise instead of misparsing it', () => {
        expect.assertions(1);

        const out = new BitOutputStream();

        out.write(UNKNOWN_TRAILER_VERSION, AGGREGATE_TRAILER_VERSION_BITS);
        countCodec.write(out, 7);
        countCodec.write(out, 2);

        expect(readAggregateTrailer(toInputStream(out))).toStrictEqual({ pencilCount: null, screenshotCount: null });
    });
});
