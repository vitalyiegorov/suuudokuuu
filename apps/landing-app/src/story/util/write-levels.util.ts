import { Euler } from 'three';

import { ECHO_LAYERS } from '../constant/echo-layers.constant.ts';
import { LEVEL_COLORS } from '../constant/level-colors.constant.ts';
import { LEVEL_COUNT } from '../constant/level-count.constant.ts';
import { STORY_BOARD } from '../constant/story-board.constant.ts';
import { TILE_COUNT } from '../constant/tile-count.constant.ts';
import { TILE_SLOT } from '../constant/tile-slot.constant.ts';
import { TILES } from '../constant/tiles.constant.ts';

import { addColors } from './add-colors.util.ts';
import { bell } from './bell.util.ts';
import { getBoardPoint } from './get-board-point.util.ts';
import { lightTile } from './light-tile.util.ts';
import { markTile } from './mark-tile.util.ts';
import { pitchTile } from './pitch-tile.util.ts';
import { placeTile } from './place-tile.util.ts';
import { readAt } from './read-at.util.ts';
import { scaleColor } from './scale-color.util.ts';
import { smoothBetween } from './smooth-between.util.ts';
import { turnTiles } from './turn-tiles.util.ts';

import type { StoryMomentInterface } from '../interface/story-moment.interface.ts';

const LEVEL_DROP = 10.5;
const LEVEL_LAYERS: readonly number[] = [4, 0, 1, 3, 5, 2, 7];
const TOWER_BASE = 0.16;
const TOWER_STEP = 0.05;
const LEVEL_PITCH = -0.56;
const LAST_LEVEL = LEVEL_COUNT - 1;
const LAYER_COUNT = TILE_COUNT / STORY_BOARD.CELLS;
const ECHO_SIDE = 1.1;
const ECHO_RISE = 3.4;
const ECHO_GAP = 3;
const ECHO_FADE = 0.74;
const ECHO_DIM = 0.65;
const ECHO_CLEARANCE = 1;
const ECHO_EDGE = 1;
const ECHO_ARRIVAL = { SPAN: 0.1, LEAD: 0.75, STAGGER: 0.08 } as const;
const SHOWN = { WIDTH: 0.35, LEAVE_FROM: 0.95, LEAVE_TO: 0.4, ARRIVE_FROM: 0.72, ARRIVE_TO: 0.3 } as const;
const BREATH = { SPEED: 1.3, PHASE_SPAN: 6.28, ECHO_LAG: 0.7 } as const;
const TOWER = { LEAST: 0.55, VARIANCE: 0.9, BREATH: 0.12, REST_DEPTH: 0.4 } as const;
const LIGHT = { CLUE: 0.22, CLUE_NEAR: 0.6, BLANK: 0.012, BLANK_NEAR: 0.022, GLOW: 0.14, GLOW_BREATH: 0.2 } as const;
const UNLIT = { red: 0.012, green: 0.016, blue: 0.026 } as const;
const SWIVEL = { NOD: 0.12, REST: 0.3, PER_LEVEL: 0.6, LEAN: 0.25, SPEED: 0.3, SWAY: 0.06 } as const;

const readEchoSize = (echo: number, level: number): number =>
    smoothBetween(0, ECHO_ARRIVAL.SPAN, level - LAST_LEVEL + ECHO_ARRIVAL.LEAD - echo * ECHO_ARRIVAL.STAGGER);

export const writeLevels = (frame: Float32Array, { lean, level, nod, time }: StoryMomentInterface, levels: readonly string[]): void => {
    for (let layer = 0; layer < LAYER_COUNT; layer += 1) {
        const start = layer * STORY_BOARD.CELLS;
        const own = LEVEL_LAYERS.indexOf(layer);
        const echo = ECHO_LAYERS.indexOf(layer);
        const echoSize = echo > 0 ? readEchoSize(echo, level) : 0;
        const isEcho = echoSize > 0 || own === -1;
        const shown = isEcho ? LAST_LEVEL : own;
        const givens = readAt(levels, shown);
        const color = readAt(LEVEL_COLORS, shown);
        const fade = isEcho ? ECHO_DIM * ECHO_FADE ** echo : 1;
        const near = bell(shown - level, SHOWN.WIDTH) * fade;
        const drop = (level - shown) * LEVEL_DROP;
        const size = isEcho
            ? echoSize
            : smoothBetween(SHOWN.LEAVE_FROM, SHOWN.LEAVE_TO, level - own) * smoothBetween(SHOWN.ARRIVE_FROM, SHOWN.ARRIVE_TO, own - level);

        for (let cell = 0; cell < STORY_BOARD.CELLS; cell += 1) {
            const { offset, seeds } = readAt(TILES, start + cell);
            const [x, y] = getBoardPoint(cell);
            const value = Number(givens.charAt(cell)) || 0;
            const isClue = value > 0;
            const breath = 0.5 + 0.5 * Math.sin(time * BREATH.SPEED + seeds[0] * BREATH.PHASE_SPAN - echo * BREATH.ECHO_LAG);
            const depth = isClue
                ? 0.5 + near * (TOWER_BASE + shown * TOWER_STEP) * (TOWER.LEAST + seeds[1] * TOWER.VARIANCE + breath * TOWER.BREATH)
                : TOWER.REST_DEPTH;
            const shade = isClue ? LIGHT.CLUE * fade + near * LIGHT.CLUE_NEAR : (LIGHT.BLANK + near * LIGHT.BLANK_NEAR) * fade;
            const base = Number(!isClue) * fade;

            placeTile(frame, offset, [
                x + Number(isEcho) * echo * ECHO_SIDE,
                y + drop + Number(isEcho) * (echo * ECHO_RISE + ECHO_CLEARANCE),
                (isClue ? (depth - TOWER.REST_DEPTH) / 2 : 0) - Number(isEcho) * echo * ECHO_GAP
            ]);
            frame[offset + TILE_SLOT.SCALE] = isEcho && y < ECHO_EDGE ? 0 : size;
            pitchTile(frame, offset, 0);
            lightTile(frame, offset, addColors(scaleColor(color, shade), scaleColor(UNLIT, base)));
            frame[offset + TILE_SLOT.GLOW] = isClue ? near * (LIGHT.GLOW + breath * LIGHT.GLOW_BREATH) : 0;
            markTile(frame, offset, { digit: value, ink: Number(isClue && !isEcho), depth });
        }

        const yaw =
            SWIVEL.REST + (shown - level) * SWIVEL.PER_LEVEL + lean * SWIVEL.LEAN + Math.sin(time * SWIVEL.SPEED + shown) * SWIVEL.SWAY;

        turnTiles(frame, {
            from: start,
            to: start + STORY_BOARD.CELLS,
            turn: new Euler(LEVEL_PITCH + nod * SWIVEL.NOD, yaw, 0, 'YXZ'),
            pivotY: drop
        });
    }
};
