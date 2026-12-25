const MAX_MISTAKES_BITS = 8;

export const CODEC_HEADER = {
    prefix: '_',
    versionBits: 4,
    maxMistakesBits: MAX_MISTAKES_BITS,
    maxMistakesLimit: 2 ** MAX_MISTAKES_BITS - 1
} as const;
