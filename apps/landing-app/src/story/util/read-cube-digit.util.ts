import { STORY_BOARD } from "../constant/story-board.constant.ts";

import { readBand } from "./read-band.util.ts";

export const readCubeDigit = (x: number, y: number, layer: number): number =>
  STORY_BOARD.BOX_SIZE *
    (((x % STORY_BOARD.BOX_SIZE) + readBand(y) + readBand(layer) + (layer % STORY_BOARD.BOX_SIZE)) %
      STORY_BOARD.BOX_SIZE) +
  ((readBand(x) + (y % STORY_BOARD.BOX_SIZE) + (layer % STORY_BOARD.BOX_SIZE)) %
    STORY_BOARD.BOX_SIZE) +
  1;
