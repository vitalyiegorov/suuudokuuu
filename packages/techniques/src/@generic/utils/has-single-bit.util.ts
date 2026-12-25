// oxlint-disable-next-line no-bitwise -- a mask with one bit is empty once its lowest bit is cleared
export const hasSingleBit = (mask: number): boolean => mask !== 0 && (mask & (mask - 1)) === 0;
