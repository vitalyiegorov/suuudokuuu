import { AGGREGATE_TRAILER_FORMAT } from '../constant/aggregate-trailer-format.constant';

import { varintCodec } from './varint-codec.util';

import type { DecodedGameStateInterface } from '../../@generic/interface/decoded-game-state.interface';
import type { BitInputStream, BitOutputStream } from '@thi.ng/bitstream';

type AggregateTrailerInterface = Pick<DecodedGameStateInterface, 'pencilCount' | 'screenshotCount'>;

const empty: AggregateTrailerInterface = { pencilCount: null, screenshotCount: null };

const write = (out: BitOutputStream, pencilCount: number, screenshotCount: number): void => {
    out.write(AGGREGATE_TRAILER_FORMAT.versionV1, AGGREGATE_TRAILER_FORMAT.versionBits);
    varintCodec.write(out, pencilCount, AGGREGATE_TRAILER_FORMAT.countSmallBits, AGGREGATE_TRAILER_FORMAT.countLargeBits);
    varintCodec.write(out, screenshotCount, AGGREGATE_TRAILER_FORMAT.countSmallBits, AGGREGATE_TRAILER_FORMAT.countLargeBits);
};

const read = (input: BitInputStream): AggregateTrailerInterface => {
    if (input.length - input.position < AGGREGATE_TRAILER_FORMAT.minBits) {
        return empty;
    }

    const positionBeforeTrailer = input.position;

    if (input.read(AGGREGATE_TRAILER_FORMAT.versionBits) !== AGGREGATE_TRAILER_FORMAT.versionV1) {
        input.seek(positionBeforeTrailer);

        return empty;
    }

    return {
        pencilCount: varintCodec.read(input, AGGREGATE_TRAILER_FORMAT.countSmallBits, AGGREGATE_TRAILER_FORMAT.countLargeBits),
        screenshotCount: varintCodec.read(input, AGGREGATE_TRAILER_FORMAT.countSmallBits, AGGREGATE_TRAILER_FORMAT.countLargeBits)
    };
};

export const aggregateTrailerCodec = { empty, read, write } as const;
