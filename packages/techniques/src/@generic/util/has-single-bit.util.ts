export const hasSingleBit = (mask: number): boolean => mask !== 0 && (mask & (mask - 1)) === 0;
