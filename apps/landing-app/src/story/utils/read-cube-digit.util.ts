import { BOX_SIZE } from '../constants/tile-layout.constant.ts';

import { readBand } from './read-band.util.ts';

export const readCubeDigit = (x: number, y: number, layer: number): number =>
    BOX_SIZE * (((x % BOX_SIZE) + readBand(y) + readBand(layer) + (layer % BOX_SIZE)) % BOX_SIZE) +
    ((readBand(x) + (y % BOX_SIZE) + (layer % BOX_SIZE)) % BOX_SIZE) +
    1;
