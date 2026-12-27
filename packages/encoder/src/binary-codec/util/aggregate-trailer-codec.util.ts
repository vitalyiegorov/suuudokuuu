import { AGGREGATE_TRAILER_FORMAT } from '../constant/aggregate-trailer-format.constant.ts';

import { createVarintCodec } from './create-varint-codec.util.ts';

import type { DecodedGameStateInterface } from '../../@generic/interface/decoded-game-state.interface.ts';
import type { BitInputStream, BitOutputStream } from '@thi.ng/bitstream';

type AggregateTrailerInterface = Pick<DecodedGameStateInterface, 'pencilCount' | 'screenshotCount'>;

const countCodec = createVarintCodec(AGGREGATE_TRAILER_FORMAT.countSmallBits, AGGREGATE_TRAILER_FORMAT.countLargeBits);

const empty: AggregateTrailerInterface = { pencilCount: null, screenshotCount: null };

const write = (out: BitOutputStream, pencilCount: number, screenshotCount: number): void => {
    out.write(AGGREGATE_TRAILER_FORMAT.versionV1, AGGREGATE_TRAILER_FORMAT.versionBits);
    countCodec.write(out, pencilCount);
    countCodec.write(out, screenshotCount);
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
        pencilCount: countCodec.read(input),
        screenshotCount: countCodec.read(input)
    };
};

export const aggregateTrailerCodec = { empty, read, write } as const;
