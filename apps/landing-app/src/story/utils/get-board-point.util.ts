import { BOARD_CENTER, BOARD_SIZE, BOX_SIZE } from '../constants/tile-layout.constant.ts';

const BOARD_PITCH = 1.03;
const BOX_GAP = 0.25;

const getLine = (line: number): number => (line - BOARD_CENTER) * BOARD_PITCH + (Math.floor(line / BOX_SIZE) - 1) * BOX_GAP;

export const getBoardPoint = (cell: number): readonly [number, number] => [
    getLine(cell % BOARD_SIZE),
    -getLine(Math.floor(cell / BOARD_SIZE))
];
