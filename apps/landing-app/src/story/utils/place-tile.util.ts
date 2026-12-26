import { TILE_SLOT } from '../constants/tile-layout.constant';

export const placeTile = (frame: Float32Array, offset: number, [x, y, z]: readonly [number, number, number], scale: number): void => {
    frame[offset + TILE_SLOT.PLACE_X] = x;
    frame[offset + TILE_SLOT.PLACE_Y] = y;
    frame[offset + TILE_SLOT.PLACE_Z] = z;
    frame[offset + TILE_SLOT.SCALE] = scale;
};
