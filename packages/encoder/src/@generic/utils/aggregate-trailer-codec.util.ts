import { AGGREGATE_TRAILER_FORMAT } from '../constants/aggregate-trailer-format.constant';

import { readVarint, writeVarint } from './varint.util';

import type { DecodedGameStateInterface } from '../interfaces/decoded-game-state.interface';
import type { BitInputStream, BitOutputStream } from '@thi.ng/bitstream';

export type AggregateTrailerInterface = Pick<DecodedGameStateInterface, 'pencilCount' | 'screenshotCount'>;

export const emptyAggregateTrailer: AggregateTrailerInterface = { pencilCount: null, screenshotCount: null };

export const writeAggregateTrailer = (out: BitOutputStream, pencilCount: number, screenshotCount: number): void => {
    out.write(AGGREGATE_TRAILER_FORMAT.versionV1, AGGREGATE_TRAILER_FORMAT.versionBits);
    writeVarint(out, pencilCount, AGGREGATE_TRAILER_FORMAT.countSmallBits, AGGREGATE_TRAILER_FORMAT.countLargeBits);
    writeVarint(out, screenshotCount, AGGREGATE_TRAILER_FORMAT.countSmallBits, AGGREGATE_TRAILER_FORMAT.countLargeBits);
};

export const readAggregateTrailer = (input: BitInputStream): AggregateTrailerInterface => {
    if (input.length - input.position < AGGREGATE_TRAILER_FORMAT.minBits) {
        return emptyAggregateTrailer;
    }

    const positionBeforeTrailer = input.position;

    if (input.read(AGGREGATE_TRAILER_FORMAT.versionBits) !== AGGREGATE_TRAILER_FORMAT.versionV1) {
        input.seek(positionBeforeTrailer);

        return emptyAggregateTrailer;
    }

    return {
        pencilCount: readVarint(input, AGGREGATE_TRAILER_FORMAT.countSmallBits, AGGREGATE_TRAILER_FORMAT.countLargeBits),
        screenshotCount: readVarint(input, AGGREGATE_TRAILER_FORMAT.countSmallBits, AGGREGATE_TRAILER_FORMAT.countLargeBits)
    };
};
