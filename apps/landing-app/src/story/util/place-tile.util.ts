import { TILE_SLOT } from "../constant/tile-slot.constant.ts";

export const placeTile = (
  frame: Float32Array,
  offset: number,
  [x, y, z]: readonly [number, number, number],
): void => {
  frame[offset + TILE_SLOT.PLACE_X] = x;
  frame[offset + TILE_SLOT.PLACE_Y] = y;
  frame[offset + TILE_SLOT.PLACE_Z] = z;
};
