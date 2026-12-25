const CODE_BITS = 6;

export const TECHNIQUE_TRAILER_FORMAT = {
    versionBits: 4,
    versionV1: 1,
    codeBits: CODE_BITS,
    codeMax: 2 ** CODE_BITS - 2
} as const;
