import { TILE_SLOT } from '../constants/tile-layout.constant.ts';

export const pitchTile = (frame: Float32Array, offset: number, pitch: number): void => {
    frame[offset + TILE_SLOT.TURN_X] = Math.sin(pitch / 2);
    frame[offset + TILE_SLOT.TURN_Y] = 0;
    frame[offset + TILE_SLOT.TURN_Z] = 0;
    frame[offset + TILE_SLOT.TURN_W] = Math.cos(pitch / 2);
};
