import { OPENING_LAYER } from '../constants/tile-layout.constant';
import { TILES } from '../constants/tiles.constant';

import { lightTile } from './light-tile.util';
import { markTile } from './mark-tile.util';
import { pitchTile } from './pitch-tile.util';
import { placeTile } from './place-tile.util';

const NOWHERE = [0, 0, 0] as const;
const NO_LIGHT = { red: 0, green: 0, blue: 0 } as const;

export const parkTiles = (frame: Float32Array): void => {
    for (const { layer, offset } of TILES) {
        if (layer !== OPENING_LAYER) {
            placeTile(frame, offset, NOWHERE, 0);
            pitchTile(frame, offset, 0);
            lightTile(frame, offset, NO_LIGHT, 0);
            markTile(frame, offset, { digit: 0, ink: 0, depth: 1 });
        }
    }
};
