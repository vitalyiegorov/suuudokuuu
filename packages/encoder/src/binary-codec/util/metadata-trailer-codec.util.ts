import { isNumber } from '@rnw-community/shared';

import { METADATA_TRAILER_FORMAT } from '../constant/metadata-trailer-format.constant.ts';

import { clampToRange } from './clamp-to-range.util.ts';

import type { DecodedGameStateInterface } from '../../@generic/interface/decoded-game-state.interface.ts';
import type { BitInputStream, BitOutputStream } from '@thi.ng/bitstream';

const DIFFICULTY_CODE_UNKNOWN = 2 ** METADATA_TRAILER_FORMAT.difficultyCodeBits - 1;

type MetadataTrailerInterface = Pick<DecodedGameStateInterface, 'rating' | 'isRatingCeiling' | 'difficulty'>;

const empty: MetadataTrailerInterface = { rating: 0, isRatingCeiling: false, difficulty: null };

const isValidDifficultyCode = (code: number | null): code is number =>
    isNumber(code) && Number.isInteger(code) && code >= 0 && code <= METADATA_TRAILER_FORMAT.difficultyCodeMax;

const readDifficultyCode = (input: BitInputStream): number | null => {
    const code = input.read(METADATA_TRAILER_FORMAT.difficultyCodeBits);

    return isValidDifficultyCode(code) ? code : null;
};

const write = (out: BitOutputStream, { rating, isRatingCeiling, difficulty }: MetadataTrailerInterface): void => {
    const safeRating = clampToRange(rating, METADATA_TRAILER_FORMAT.ratingValueMax);
    const safeDifficulty = isValidDifficultyCode(difficulty) ? difficulty : DIFFICULTY_CODE_UNKNOWN;

    out.write(METADATA_TRAILER_FORMAT.versionV2, METADATA_TRAILER_FORMAT.versionBits);
    out.write(safeRating, METADATA_TRAILER_FORMAT.ratingValueBits);
    out.write(isRatingCeiling ? 1 : 0, METADATA_TRAILER_FORMAT.ratingCeilingFlagBits);
    out.write(safeDifficulty, METADATA_TRAILER_FORMAT.difficultyCodeBits);
};

const read = (input: BitInputStream): MetadataTrailerInterface => {
    const positionBeforeTrailer = input.position;
    const availableBits = input.length - positionBeforeTrailer;

    if (availableBits < METADATA_TRAILER_FORMAT.versionBits) {
        return empty;
    }

    const version = input.read(METADATA_TRAILER_FORMAT.versionBits);
    const isLegacyDifficultyTrailer = version === METADATA_TRAILER_FORMAT.versionV1 && availableBits >= METADATA_TRAILER_FORMAT.v1Bits;
    const isCombinedTrailer = version === METADATA_TRAILER_FORMAT.versionV2 && availableBits >= METADATA_TRAILER_FORMAT.v2Bits;

    if (isLegacyDifficultyTrailer) {
        return { ...empty, difficulty: readDifficultyCode(input) };
    }

    if (isCombinedTrailer) {
        return {
            rating: input.read(METADATA_TRAILER_FORMAT.ratingValueBits),
            isRatingCeiling: input.read(METADATA_TRAILER_FORMAT.ratingCeilingFlagBits) === 1,
            difficulty: readDifficultyCode(input)
        };
    }

    input.seek(positionBeforeTrailer);

    return empty;
};

export const metadataTrailerCodec = { empty, read, write } as const;
