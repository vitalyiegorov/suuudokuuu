import { STORY_BOARD } from '../constant/story-board.constant.ts';

export const readBand = (line: number): number => Math.floor(line / STORY_BOARD.BOX_SIZE);
