import { TILE_SLOT } from '../constants/tile-layout.constant';

import type { StoryColorInterface } from '../interfaces/story-color.interface';

export const lightTile = (frame: Float32Array, offset: number, { blue, green, red }: StoryColorInterface, glow: number): void => {
    frame[offset + TILE_SLOT.RED] = red;
    frame[offset + TILE_SLOT.GREEN] = green;
    frame[offset + TILE_SLOT.BLUE] = blue;
    frame[offset + TILE_SLOT.GLOW] = glow;
};
