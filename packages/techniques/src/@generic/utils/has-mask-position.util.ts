import { getPositionBit } from './get-position-bit.util';

// oxlint-disable-next-line no-bitwise -- tests whether one position bit is part of the mask
export const hasMaskPosition = (mask: number, position: number): boolean => (mask & getPositionBit(position)) !== 0;
