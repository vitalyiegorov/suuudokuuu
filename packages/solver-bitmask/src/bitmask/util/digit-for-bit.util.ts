const INT32_BIT_WIDTH = 32;

export const digitForBit = (bit: number): number => INT32_BIT_WIDTH - Math.clz32(bit);
