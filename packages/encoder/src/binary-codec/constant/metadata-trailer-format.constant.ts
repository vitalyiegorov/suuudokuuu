const VERSION_BITS = 4;
const DIFFICULTY_CODE_BITS = 3;
const RATING_VALUE_BITS = 7;
const RATING_CEILING_FLAG_BITS = 1;

export const METADATA_TRAILER_FORMAT = {
    versionBits: VERSION_BITS,
    versionV1: 1,
    versionV2: 2,
    difficultyCodeBits: DIFFICULTY_CODE_BITS,
    difficultyCodeMax: 6,
    ratingValueBits: RATING_VALUE_BITS,
    ratingValueMax: 2 ** RATING_VALUE_BITS - 1,
    ratingCeilingFlagBits: RATING_CEILING_FLAG_BITS,
    v1Bits: VERSION_BITS + DIFFICULTY_CODE_BITS,
    v2Bits: VERSION_BITS + RATING_VALUE_BITS + RATING_CEILING_FLAG_BITS + DIFFICULTY_CODE_BITS
} as const;
