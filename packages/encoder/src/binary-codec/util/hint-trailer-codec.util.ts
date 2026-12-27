import { HINT_TRAILER_VERSION_BITS } from '../constant/hint-trailer-version-bits.constant.ts';

import type { DecodedGameStateInterface } from '../../@generic/interface/decoded-game-state.interface.ts';
import type { BitInputStream, BitOutputStream } from '@thi.ng/bitstream';

const HINT_TRAILER_VERSION_V1 = 1;
const HINT_FLAG_BITS = 1;

type HintTrailerInterface = Pick<DecodedGameStateInterface, 'hints'>;

const empty: HintTrailerInterface = { hints: null };

const write = (out: BitOutputStream, hints: boolean[], cellEventCount: number): void => {
    out.write(HINT_TRAILER_VERSION_V1, HINT_TRAILER_VERSION_BITS);

    for (let cellEventIndex = 0; cellEventIndex < cellEventCount; cellEventIndex += 1) {
        out.write(hints[cellEventIndex] === true ? 1 : 0, HINT_FLAG_BITS);
    }
};

const read = (input: BitInputStream, cellEventCount: number): HintTrailerInterface => {
    const positionBeforeTrailer = input.position;

    if (cellEventCount === 0 || input.length - positionBeforeTrailer < HINT_TRAILER_VERSION_BITS + cellEventCount * HINT_FLAG_BITS) {
        return empty;
    }

    if (input.read(HINT_TRAILER_VERSION_BITS) !== HINT_TRAILER_VERSION_V1) {
        input.seek(positionBeforeTrailer);

        return empty;
    }

    return { hints: Array.from({ length: cellEventCount }, () => input.read(HINT_FLAG_BITS) === 1) };
};

export const hintTrailerCodec = { read, write } as const;
