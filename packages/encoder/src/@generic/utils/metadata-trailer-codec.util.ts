import { isNumber } from '@rnw-community/shared';

import { METADATA_TRAILER_FORMAT } from '../constants/metadata-trailer-format.constant';

import { clampToRange } from './clamp-to-range.util';

import type { DecodedGameStateInterface } from '../interfaces/decoded-game-state.interface';
import type { BitInputStream, BitOutputStream } from '@thi.ng/bitstream';

const DIFFICULTY_CODE_UNKNOWN = 2 ** METADATA_TRAILER_FORMAT.difficultyCodeBits - 1;

export type MetadataTrailerInterface = Pick<DecodedGameStateInterface, 'rating' | 'isRatingCeiling' | 'difficulty'>;

export const emptyMetadataTrailer: MetadataTrailerInterface = { rating: 0, isRatingCeiling: false, difficulty: null };

const isValidDifficultyCode = (code: number | null): code is number =>
    isNumber(code) && Number.isInteger(code) && code >= 0 && code <= METADATA_TRAILER_FORMAT.difficultyCodeMax;

const readDifficultyCode = (input: BitInputStream): number | null => {
    const code = input.read(METADATA_TRAILER_FORMAT.difficultyCodeBits);

    return isValidDifficultyCode(code) ? code : null;
};

export const writeMetadataTrailer = (out: BitOutputStream, rating: number, isRatingCeiling: boolean, difficulty: number | null): void => {
    const safeRating = clampToRange(rating, METADATA_TRAILER_FORMAT.ratingValueMax);
    const safeDifficulty = isValidDifficultyCode(difficulty) ? difficulty : DIFFICULTY_CODE_UNKNOWN;

    out.write(METADATA_TRAILER_FORMAT.versionV2, METADATA_TRAILER_FORMAT.versionBits);
    out.write(safeRating, METADATA_TRAILER_FORMAT.ratingValueBits);
    out.write(isRatingCeiling ? 1 : 0, METADATA_TRAILER_FORMAT.ratingCeilingFlagBits);
    out.write(safeDifficulty, METADATA_TRAILER_FORMAT.difficultyCodeBits);
};

export const readMetadataTrailer = (input: BitInputStream): MetadataTrailerInterface => {
    const positionBeforeTrailer = input.position;
    const availableBits = input.length - positionBeforeTrailer;

    if (availableBits < METADATA_TRAILER_FORMAT.versionBits) {
        return emptyMetadataTrailer;
    }

    const version = input.read(METADATA_TRAILER_FORMAT.versionBits);
    const isLegacyDifficultyTrailer = version === METADATA_TRAILER_FORMAT.versionV1 && availableBits >= METADATA_TRAILER_FORMAT.v1Bits;
    const isCombinedTrailer = version === METADATA_TRAILER_FORMAT.versionV2 && availableBits >= METADATA_TRAILER_FORMAT.v2Bits;

    if (isLegacyDifficultyTrailer) {
        return { ...emptyMetadataTrailer, difficulty: readDifficultyCode(input) };
    }

    if (isCombinedTrailer) {
        return {
            rating: input.read(METADATA_TRAILER_FORMAT.ratingValueBits),
            isRatingCeiling: input.read(METADATA_TRAILER_FORMAT.ratingCeilingFlagBits) === 1,
            difficulty: readDifficultyCode(input)
        };
    }

    input.seek(positionBeforeTrailer);

    return emptyMetadataTrailer;
};
