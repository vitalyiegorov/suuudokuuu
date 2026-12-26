import { STORY_BOARD } from '../constant/story-board.constant.ts';
import { TILE_SLOT } from '../constant/tile-slot.constant.ts';
import { TILES } from '../constant/tiles.constant.ts';

import { lightTile } from './light-tile.util.ts';
import { markTile } from './mark-tile.util.ts';
import { pitchTile } from './pitch-tile.util.ts';
import { placeTile } from './place-tile.util.ts';

const NOWHERE = [0, 0, 0] as const;
const NO_LIGHT = { red: 0, green: 0, blue: 0 } as const;

export const parkTiles = (frame: Float32Array): void => {
    for (const { layer, offset } of TILES) {
        if (layer !== STORY_BOARD.LAYER) {
            placeTile(frame, offset, NOWHERE);
            frame[offset + TILE_SLOT.SCALE] = 0;
            pitchTile(frame, offset, 0);
            lightTile(frame, offset, NO_LIGHT);
            frame[offset + TILE_SLOT.GLOW] = 0;
            markTile(frame, offset, { digit: 0, ink: 0, depth: 1 });
        }
    }
};
