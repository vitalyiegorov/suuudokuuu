import { TILE_SLOT } from '../constants/tile-layout.constant.ts';

interface TileMarkInterface {
    readonly digit: number;
    readonly ink: number;
    readonly depth: number;
}

export const markTile = (frame: Float32Array, offset: number, { depth, digit, ink }: TileMarkInterface): void => {
    frame[offset + TILE_SLOT.DIGIT] = digit;
    frame[offset + TILE_SLOT.INK] = ink;
    frame[offset + TILE_SLOT.DEPTH] = depth;
};
