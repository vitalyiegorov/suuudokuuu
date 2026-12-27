import { Euler, MathUtils } from 'three';

import { STORY_BOARD } from '../constant/story-board.constant.ts';
import { TILE_SLOT } from '../constant/tile-slot.constant.ts';
import { TILE_STRIDE } from '../constant/tile-stride.constant.ts';

import { addColors } from './add-colors.util.ts';
import { bell } from './bell.util.ts';
import { clampUnit } from './clamp-unit.util.ts';
import { getBoardPoint } from './get-board-point.util.ts';
import { lightTile } from './light-tile.util.ts';
import { markTile } from './mark-tile.util.ts';
import { parkTiles } from './park-tiles.util.ts';
import { pitchTile } from './pitch-tile.util.ts';
import { placeTile } from './place-tile.util.ts';
import { readBand } from './read-band.util.ts';
import { scaleColor } from './scale-color.util.ts';
import { smoothBetween } from './smooth-between.util.ts';
import { turnTiles } from './turn-tiles.util.ts';

import type { StoryColorInterface } from '../interface/story-color.interface.ts';
import type { StoryDataInterface } from '../interface/story-data.interface.ts';
import type { StoryMomentInterface } from '../interface/story-moment.interface.ts';

const BLANK = { red: 0.028, green: 0.045, blue: 0.09 } as const;
const GIVEN = { red: 0.05, green: 0.12, blue: 0.34 } as const;
const GOLD = { red: 1, green: 0.66, blue: 0.08 } as const;
const WAKE = { red: 0.05, green: 0.3, blue: 0.95 } as const;
const PROOF = { red: 0.9, green: 0.52, blue: 0.06 } as const;
const KEPT = 0.8;
const LINE = { red: 0.05, green: 0.2, blue: 0.56 } as const;
const BOARD_CELLS_PER_BAND = STORY_BOARD.SIZE * STORY_BOARD.BOX_SIZE;
const BOARD_START = STORY_BOARD.LAYER * STORY_BOARD.CELLS;
const DIGIT_DEPTH = 0.42;
const DROP_DONE_AT = 0.45;
const BEAT_SPEED = 2.6;
const RING = { HEIGHT: 0.75, SPEED: 9, WIDTH: 1.1, FADED_AT: 2.2, LIFT: 0.9, GLOW: 0.16 } as const;
const RIPPLE = { SPEED: 9, LENGTH: 0.3, STRENGTH: 0.3, GLOW: 0.1 } as const;
const CLUE = { FROM: 0.05, TO: 0.3, PACE: 4, GLOW: 0.25 } as const;
const TURN = { FROM: 0.4, TO: 0.6, DIP: 0.75 } as const;
const TARGET = {
    LANDED_AT: 0.7,
    JUMP: 2.4,
    HOVER: 0.35,
    HOVER_BEAT: 0.25,
    LIT_AT: 0.08,
    PLACED_GLOW: 0.75,
    GLOW: 0.35,
    BEAT_GLOW: 0.6
} as const;
const SWIVEL = { PITCH: -0.16, NOD: 0.2, YAW: -0.3, LEAN: 0.35 } as const;

interface BoardMomentInterface {
    readonly hold: number;
    readonly placed: number;
    readonly beat: number;
    readonly opening: StoryDataInterface['opening'];
}

const isPeer = (cell: number, target: number): boolean => {
    const [x, y, targetX, targetY] = [
        cell % STORY_BOARD.SIZE,
        Math.floor(cell / STORY_BOARD.SIZE),
        target % STORY_BOARD.SIZE,
        Math.floor(target / STORY_BOARD.SIZE)
    ];
    const isSameBox = readBand(x) === readBand(targetX) && readBand(y) === readBand(targetY);

    return x === targetX || y === targetY || isSameBox;
};

const isOnLine = (cell: number, source: number, target: number): boolean => {
    const isSameRow = Math.floor(cell / STORY_BOARD.SIZE) === Math.floor(source / STORY_BOARD.SIZE);
    const isSameColumn = cell % STORY_BOARD.SIZE === source % STORY_BOARD.SIZE;
    const isRowUseful = Math.floor(source / BOARD_CELLS_PER_BAND) === Math.floor(target / BOARD_CELLS_PER_BAND);

    return isRowUseful ? isSameRow : isSameColumn;
};

const readLine = (cell: number, clue: number, { hold, opening: { proof, target } }: BoardMomentInterface): number =>
    proof.includes(cell)
        ? Math.max(clue, clampUnit(hold * CLUE.PACE) * KEPT)
        : Number(proof.some(source => isOnLine(cell, source, target))) * clue;

const readBase = (plain: StoryColorInterface, isProof: boolean, line: number): StoryColorInterface => {
    const turned = smoothBetween(TURN.FROM, TURN.TO, line);
    const dip = 1 - TURN.DIP * Math.sin(line * Math.PI) * Number(line < KEPT);
    const [lead, rest] = isProof ? [turned * MathUtils.lerp(dip, line ** 2, turned), (1 - turned) * dip] : [line ** 2, (1 - line) ** 2];

    return addColors(scaleColor(plain, rest), scaleColor(isProof ? PROOF : LINE, lead));
};

const writeTarget = (frame: Float32Array, cell: number, { beat, hold, opening: { digit }, placed }: BoardMomentInterface): void => {
    const offset = (BOARD_START + cell) * TILE_STRIDE;
    const [x, y] = getBoardPoint(cell);
    const hasPlaced = placed > 0;
    const rise = hasPlaced
        ? Math.sin(clampUnit(placed / TARGET.LANDED_AT) * Math.PI) * TARGET.JUMP
        : TARGET.HOVER + beat * TARGET.HOVER_BEAT;
    const lit = smoothBetween(0, TARGET.LIT_AT, hold);

    placeTile(frame, offset, [x, y, rise]);
    frame[offset + TILE_SLOT.SCALE] = 1;
    lightTile(frame, offset, addColors(scaleColor(BLANK, (1 - lit) ** 2), scaleColor(GOLD, lit)));
    frame[offset + TILE_SLOT.GLOW] = (hasPlaced ? TARGET.PLACED_GLOW : TARGET.GLOW + beat * TARGET.BEAT_GLOW) * lit;
    markTile(frame, offset, { digit, ink: smoothBetween(0, DROP_DONE_AT, placed), depth: DIGIT_DEPTH });
};

const writeClue = (frame: Float32Array, cell: number, moment: BoardMomentInterface): void => {
    const { hold, opening, placed } = moment;
    const offset = (BOARD_START + cell) * TILE_STRIDE;
    const [x, y] = getBoardPoint(cell);
    const [targetX, targetY] = getBoardPoint(opening.target);
    const distance = Math.hypot(x - targetX, y - targetY);
    const ring = placed > 0 ? RING.HEIGHT * bell(distance - placed * RING.SPEED, RING.WIDTH) * clampUnit(RING.FADED_AT - placed) : 0;
    const value = Number(opening.givens[cell]) || 0;
    const wake =
        placed > 0 && isPeer(cell, opening.target)
            ? smoothBetween(distance / RIPPLE.SPEED, distance / RIPPLE.SPEED + RIPPLE.LENGTH, placed) * RIPPLE.STRENGTH
            : 0;
    const clue = smoothBetween(CLUE.FROM, CLUE.TO, hold);
    const isProof = opening.proof.includes(cell);
    const base = readBase(value > 0 ? GIVEN : BLANK, isProof, readLine(cell, clue, moment));

    placeTile(frame, offset, [x, y, ring * RING.LIFT]);
    frame[offset + TILE_SLOT.SCALE] = 1;
    lightTile(frame, offset, addColors(scaleColor(base, 1 - wake), scaleColor(WAKE, wake)));
    frame[offset + TILE_SLOT.GLOW] = ring * RING.GLOW + wake * RIPPLE.GLOW + (isProof ? clue * CLUE.GLOW : 0);
    markTile(frame, offset, { digit: value, ink: value > 0 ? 1 : 0, depth: DIGIT_DEPTH });
};

const writeCell = (frame: Float32Array, cell: number, moment: BoardMomentInterface): void => {
    pitchTile(frame, (BOARD_START + cell) * TILE_STRIDE, 0);

    if (cell === moment.opening.target) {
        writeTarget(frame, cell, moment);
    } else {
        writeClue(frame, cell, moment);
    }
};

export const writeBoard = (
    frame: Float32Array,
    { hold, lean, nod, placed, time }: StoryMomentInterface,
    opening: StoryDataInterface['opening']
): void => {
    const moment: BoardMomentInterface = { hold, placed, beat: 0.5 + 0.5 * Math.sin(time * BEAT_SPEED), opening };

    parkTiles(frame);

    for (let cell = 0; cell < STORY_BOARD.CELLS; cell += 1) {
        writeCell(frame, cell, moment);
    }

    turnTiles(frame, {
        from: BOARD_START,
        to: BOARD_START + STORY_BOARD.CELLS,
        turn: new Euler(SWIVEL.PITCH + nod * SWIVEL.NOD, SWIVEL.YAW + lean * SWIVEL.LEAN, 0, 'YXZ'),
        pivotY: 0
    });
};
