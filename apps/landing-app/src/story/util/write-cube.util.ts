import { Euler } from 'three';

import { STORY_BOARD } from '../constant/story-board.constant.ts';
import { TILE_COUNT } from '../constant/tile-count.constant.ts';
import { TILE_SLOT } from '../constant/tile-slot.constant.ts';
import { TILES } from '../constant/tiles.constant.ts';

import { bell } from './bell.util.ts';
import { lightTile } from './light-tile.util.ts';
import { markTile } from './mark-tile.util.ts';
import { pitchTile } from './pitch-tile.util.ts';
import { placeTile } from './place-tile.util.ts';
import { readAt } from './read-at.util.ts';
import { readBand } from './read-band.util.ts';
import { readCubeDigit } from './read-cube-digit.util.ts';
import { scaleColor } from './scale-color.util.ts';
import { smoothBetween } from './smooth-between.util.ts';
import { turnTiles } from './turn-tiles.util.ts';

import type { StoryMomentInterface } from '../interface/story-moment.interface.ts';

const CUBE_PITCH = 1.02;
const CUBE_TILT = 0.5;
const BOX_GAP = 0.2;
const OUTER_FACE_CODE = 0.01;
const WARM_GLOW = 0.35;
const UNFOLD = { FROM: 0.55, SPREAD: 0.36 } as const;
const SWEEP = { SPEED: 0.22, TRAVEL: 18, START: 9, WIDTH: 1.6, GLOW: 0.3 } as const;
const SHADE = { LEAST: 0.85, VARIANCE: 0.3 } as const;
const SPARK = { SPEED: 0.7, PHASE_SPAN: 6.28, GLOW: 0.2 } as const;
const SPIN = { DRIFT: 0.16, LEAN: 0.3, NOD: 0.15 } as const;
const STRATA = [
    { red: 0.008, green: 0.05, blue: 0.32 },
    { red: 0.01, green: 0.075, blue: 0.46 },
    { red: 0.014, green: 0.11, blue: 0.6 },
    { red: 0.03, green: 0.2, blue: 0.78 },
    { red: 0.04, green: 0.22, blue: 0.72 },
    { red: 1, green: 0.6, blue: 0.08 },
    { red: 0.96, green: 0.52, blue: 0.045 },
    { red: 0.88, green: 0.43, blue: 0.03 },
    { red: 0.72, green: 0.31, blue: 0.02 }
] as const;

const readEnd = (line: number): number => (line === 0 ? 1 : 2 * Number(line === STORY_BOARD.SIZE - 1));

const readOuterFaces = (x: number, y: number, layer: number): number =>
    (1 +
        readEnd(x) +
        STORY_BOARD.BOX_SIZE * readEnd(STORY_BOARD.SIZE - 1 - y) +
        STORY_BOARD.BOX_SIZE * STORY_BOARD.BOX_SIZE * readEnd(STORY_BOARD.SIZE - 1 - layer)) *
    OUTER_FACE_CODE;

const readPlace = (line: number): number => (line - STORY_BOARD.CENTER) * CUBE_PITCH + (readBand(line) - 1) * BOX_GAP;

export const writeCube = (frame: Float32Array, { hold, lean, nod, spin, time }: StoryMomentInterface): void => {
    const open = smoothBetween(UNFOLD.FROM, 1, hold);
    const sweep = ((time * SWEEP.SPEED) % 1) * SWEEP.TRAVEL - SWEEP.START;

    for (const { layer, offset, seeds, x, y } of TILES) {
        const height = -readPlace(layer) * (1 + open * UNFOLD.SPREAD);
        const light = bell(height - sweep, SWEEP.WIDTH);
        const shade = SHADE.LEAST + seeds[1] * SHADE.VARIANCE;
        const spark = Math.max(0, Math.sin(time * SPARK.SPEED + seeds[0] * SPARK.PHASE_SPAN)) ** 6;

        placeTile(frame, offset, [readPlace(x), height, readPlace(y)]);
        frame[offset + TILE_SLOT.SCALE] = 1;
        pitchTile(frame, offset, -Math.PI / 2);
        lightTile(frame, offset, scaleColor(readAt(STRATA, layer), shade));
        frame[offset + TILE_SLOT.GLOW] = (light * SWEEP.GLOW + spark * SPARK.GLOW) * (layer > STORY_BOARD.LAYER ? WARM_GLOW : 1);
        markTile(frame, offset, { digit: readCubeDigit(x, y, layer) + readOuterFaces(x, y, layer), ink: 1, depth: 1 });
    }

    turnTiles(frame, {
        from: 0,
        to: TILE_COUNT,
        turn: new Euler(CUBE_TILT + nod * SPIN.NOD, time * SPIN.DRIFT + spin + lean * SPIN.LEAN, 0),
        pivotY: 0
    });
};
