import { BIT_ENCODING } from '../../@generic/constant/bit-encoding.constant.ts';
import { GRID_SIZE } from '../../@generic/constant/grid-size.constant.ts';
import { isValidCellIndex } from '../../@generic/util/is-valid-cell-index.util.ts';
import { isValidCellValue } from '../../@generic/util/is-valid-cell-value.util.ts';

import { clampToRange } from './clamp-to-range.util.ts';
import { createVarintCodec } from './create-varint-codec.util.ts';

import type { DecodedGameStateInterface } from '../../@generic/interface/decoded-game-state.interface.ts';
import type { BitInputStream, BitOutputStream } from '@thi.ng/bitstream';

const SCORE_SMALL_BITS = 12;
const SCORE_LARGE_BITS = 24;
const CANDIDATE_COUNT_BITS = 7;
const CANDIDATE_MASK_BITS = 9;
const ANCHOR_SECONDS_BITS = 32;

const scoreCodec = createVarintCodec(SCORE_SMALL_BITS, SCORE_LARGE_BITS);

type HandoffExtrasInterface = Pick<DecodedGameStateInterface, 'anchorSeconds' | 'candidates' | 'score'>;

const CANDIDATE_BIT_BASE = 2;

const getCandidateMask = (values: number[]): number => {
    let mask = 0;

    for (const value of new Set(values)) {
        if (!isValidCellValue(value)) {
            throw new Error('Invalid candidate value');
        }

        mask += CANDIDATE_BIT_BASE ** (value - 1);
    }

    return mask;
};

const getCandidateValues = (mask: number): number[] => {
    const values: number[] = [];

    for (let value = 1; value <= GRID_SIZE; value += 1) {
        const isSet = Math.floor(mask / CANDIDATE_BIT_BASE ** (value - 1)) % CANDIDATE_BIT_BASE === 1;

        if (isSet) {
            values.push(value);
        }
    }

    return values;
};

const write = (out: BitOutputStream, extras: HandoffExtrasInterface, isChallengeRun: boolean): void => {
    scoreCodec.write(out, extras.score);

    const filledEntries = Object.entries(extras.candidates).filter(([, values]) => values.length > 0);

    out.write(filledEntries.length, CANDIDATE_COUNT_BITS);

    for (const [cellIndex, values] of filledEntries) {
        const position = Number(cellIndex);

        if (!isValidCellIndex(position)) {
            throw new Error('Invalid candidate cell index');
        }

        out.write(position, BIT_ENCODING.cellIndexBits);
        out.write(getCandidateMask(values), CANDIDATE_MASK_BITS);
    }

    if (isChallengeRun) {
        out.write(clampToRange(extras.anchorSeconds, 2 ** ANCHOR_SECONDS_BITS - 1), ANCHOR_SECONDS_BITS);
    }
};

const read = (input: BitInputStream, isChallengeRun: boolean): HandoffExtrasInterface => {
    const score = scoreCodec.read(input);
    const candidateCount = input.read(CANDIDATE_COUNT_BITS);
    const candidates: Record<number, number[]> = {};

    for (let entryIndex = 0; entryIndex < candidateCount; entryIndex += 1) {
        const cellIndex = input.read(BIT_ENCODING.cellIndexBits);

        if (!isValidCellIndex(cellIndex)) {
            throw new Error('Invalid candidate cell index');
        }

        candidates[cellIndex] = getCandidateValues(input.read(CANDIDATE_MASK_BITS));
    }

    const anchorSeconds = isChallengeRun ? input.read(ANCHOR_SECONDS_BITS) : 0;

    return { anchorSeconds, candidates, score };
};

const empty: HandoffExtrasInterface = { anchorSeconds: 0, candidates: {}, score: 0 };

export const handoffExtrasCodec = { empty, read, write } as const;
