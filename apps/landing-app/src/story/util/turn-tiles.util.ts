import { Quaternion, Vector3 } from 'three';

import { TILE_SLOT } from '../constant/tile-slot.constant.ts';
import { TILE_STRIDE } from '../constant/tile-stride.constant.ts';

import type { Euler } from 'three';

interface TileTurnInterface {
    readonly from: number;
    readonly to: number;
    readonly turn: Euler;
    readonly pivotY: number;
}

const pivot = new Vector3();
const place = new Vector3();
const own = new Quaternion();
const added = new Quaternion();

export const turnTiles = (frame: Float32Array, { from, pivotY, to, turn }: TileTurnInterface): void => {
    pivot.setY(pivotY);
    added.setFromEuler(turn);

    for (let index = from; index < to; index += 1) {
        const offset = index * TILE_STRIDE;

        place
            .fromArray(frame, offset + TILE_SLOT.PLACE_X)
            .sub(pivot)
            .applyQuaternion(added)
            .add(pivot)
            .toArray(frame, offset + TILE_SLOT.PLACE_X);
        own.fromArray(frame, offset + TILE_SLOT.TURN_X)
            .premultiply(added)
            .toArray(frame, offset + TILE_SLOT.TURN_X);
    }
};
