import type { HypothesisBoardInterface } from '../interface/hypothesis-board.interface';

export const getPropagationKey = (board: HypothesisBoardInterface, cellIndex: number, value: number): number =>
    cellIndex * (board.valueCount + 1) + value;
