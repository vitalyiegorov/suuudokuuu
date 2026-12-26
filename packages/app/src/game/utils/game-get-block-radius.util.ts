import { isPositiveNumber } from '@rnw-community/shared';

const minimumRadius = 3;
const maximumRadius = 10;

export const gameGetBlockRadius = (cellMargin: number): number =>
    isPositiveNumber(cellMargin) ? Math.min(maximumRadius, Math.max(minimumRadius, cellMargin)) : 0;
