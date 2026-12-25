const VERSION_BITS = 4;
const COUNT_SMALL_BITS = 8;

export const AGGREGATE_TRAILER_FORMAT = {
    versionV1: 1,
    versionBits: VERSION_BITS,
    countSmallBits: COUNT_SMALL_BITS,
    countLargeBits: 16,
    minBits: VERSION_BITS + 2 * (1 + COUNT_SMALL_BITS)
} as const;
