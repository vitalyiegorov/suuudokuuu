import { TILE_SLOT } from "../constant/tile-slot.constant.ts";

import type { StoryColorInterface } from "../interface/story-color.interface.ts";

export const lightTile = (
  frame: Float32Array,
  offset: number,
  { blue, green, red }: StoryColorInterface,
): void => {
  frame[offset + TILE_SLOT.RED] = red;
  frame[offset + TILE_SLOT.GREEN] = green;
  frame[offset + TILE_SLOT.BLUE] = blue;
};
