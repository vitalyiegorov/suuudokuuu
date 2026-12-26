import { STORY_BOARD } from '../constant/story-board.constant.ts';

const BOARD_PITCH = 1.03;
const BOX_GAP = 0.25;

const getLine = (line: number): number =>
    (line - STORY_BOARD.CENTER) * BOARD_PITCH + (Math.floor(line / STORY_BOARD.BOX_SIZE) - 1) * BOX_GAP;

export const getBoardPoint = (cell: number): readonly [number, number] => [
    getLine(cell % STORY_BOARD.SIZE),
    -getLine(Math.floor(cell / STORY_BOARD.SIZE))
];
