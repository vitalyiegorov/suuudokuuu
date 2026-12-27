import { Euler, MathUtils } from 'three';

import { STORY_BOARD } from '../constant/story-board.constant.ts';
import { TILE_SLOT } from '../constant/tile-slot.constant.ts';
import { TILE_STRIDE } from '../constant/tile-stride.constant.ts';

import { addColors } from './add-colors.util.ts';
import { bell } from './bell.util.ts';
import { getBoardPoint } from './get-board-point.util.ts';
import { lightTile } from './light-tile.util.ts';
import { markTile } from './mark-tile.util.ts';
import { parkTiles } from './park-tiles.util.ts';
import { pitchTile } from './pitch-tile.util.ts';
import { placeTile } from './place-tile.util.ts';
import { scaleColor } from './scale-color.util.ts';
import { smoothBetween } from './smooth-between.util.ts';
import { turnTiles } from './turn-tiles.util.ts';

import type { StoryColorInterface } from '../interface/story-color.interface.ts';
import type { StoryDataInterface } from '../interface/story-data.interface.ts';
import type { StoryMomentInterface } from '../interface/story-moment.interface.ts';

const BLANK = { red: 0.012, green: 0.032, blue: 0.095 } as const;
const GIVEN = { red: 0.035, green: 0.075, blue: 0.22 } as const;
const ROW = { red: 0.03, green: 0.2, blue: 0.62 } as const;
const CORNER = { red: 0.3, green: 0.72, blue: 1 } as const;
const GOLD = { red: 1, green: 0.62, blue: 0.06 } as const;
const EMBER = { red: 0.5, green: 0.014, blue: 0.05 } as const;
const PENCIL = 0.5;
const PENCIL_GROWTH = 0.2;
const PENCIL_DEPTH = 0.42;
const HINT_PITCH = -0.48;
const HINT_YAW = -0.4;
const BOARD_START = STORY_BOARD.LAYER * STORY_BOARD.CELLS;
const BEAT_SPEED = 2.2;
const BEAM = { FROM: 6, TO: -7, WIDTH: 2.2, LIFT: 0.7, PLAIN_LIFT: 0.5, PLAIN_GLOW: 0.25 } as const;
const ROW_LIGHT = { SWEPT: 0.35, GLOW: 0.2 } as const;
const CORNER_STEP = { TURN_FROM: 0.42, TURN_TO: 0.58, DIP: 0.6, LIFT: 0.2, GLOW: 0.3, BEAT_GLOW: 0.25, DEPTH: 0.8 } as const;
const CANDIDATE_INK = { BRIGHT: 0.85, DIMMED: 0.4 } as const;
const CLEARED = { SINK: 0.4, GLOW: 0.2 } as const;
const GIVEN_INK = 0.9;
const SWIVEL = { NOD: 0.12, LEAN: 0.25, HOLD: 0.5 } as const;

interface HintStepsInterface {
    readonly marks: number;
    readonly rows: number;
    readonly corners: number;
    readonly sweep: number;
    readonly cleared: number;
}

interface HintMomentInterface {
    readonly steps: HintStepsInterface;
    readonly beat: number;
    readonly rows: ReadonlySet<number>;
    readonly columns: ReadonlySet<number>;
    readonly hint: StoryDataInterface['hint'];
}

interface HintCellInterface {
    readonly offset: number;
    readonly x: number;
    readonly y: number;
    readonly value: number;
    readonly isCandidate: boolean;
    readonly rowLight: number;
    readonly beam: number;
    readonly base: StoryColorInterface;
}

const HINT_BEATS = {
    MARKED: 0.08,
    ROWS_LIT: 0.2,
    CORNERS_FROM: 0.3,
    CORNERS_LIT: 0.44,
    SWEEP_FROM: 0.52,
    SWEPT: 0.7,
    CLEAR_FROM: 0.76,
    CLEARED: 0.92
} as const;

const readHintSteps = (hold: number): HintStepsInterface => ({
    marks: smoothBetween(0, HINT_BEATS.MARKED, hold),
    rows: smoothBetween(HINT_BEATS.MARKED, HINT_BEATS.ROWS_LIT, hold),
    corners: smoothBetween(HINT_BEATS.CORNERS_FROM, HINT_BEATS.CORNERS_LIT, hold),
    sweep: smoothBetween(HINT_BEATS.SWEEP_FROM, HINT_BEATS.SWEPT, hold),
    cleared: smoothBetween(HINT_BEATS.CLEAR_FROM, HINT_BEATS.CLEARED, hold)
});

const readCell = (cell: number, { columns, hint, rows, steps }: HintMomentInterface): HintCellInterface => {
    const [x, y] = getBoardPoint(cell);
    const value = Number(hint.givens[cell]) || 0;

    return {
        offset: (BOARD_START + cell) * TILE_STRIDE,
        x,
        y,
        value,
        isCandidate: hint.candidates.includes(cell),
        rowLight: rows.has(Math.floor(cell / STORY_BOARD.SIZE)) ? steps.rows * MathUtils.lerp(1, ROW_LIGHT.SWEPT, steps.sweep) : 0,
        beam: columns.has(cell % STORY_BOARD.SIZE) ? bell(y - MathUtils.lerp(BEAM.FROM, BEAM.TO, steps.sweep), BEAM.WIDTH) : 0,
        base: value > 0 ? GIVEN : BLANK
    };
};

const writeCorner = (
    frame: Float32Array,
    { base, offset, rowLight, x, y }: HintCellInterface,
    { beat, hint, steps }: HintMomentInterface
): void => {
    const turned = smoothBetween(CORNER_STEP.TURN_FROM, CORNER_STEP.TURN_TO, steps.corners);
    const dip = 1 - CORNER_STEP.DIP * Math.sin(steps.corners * Math.PI);
    const marked = addColors(scaleColor(base, 1 - steps.rows), scaleColor(CORNER, steps.rows));

    placeTile(frame, offset, [x, y, steps.corners * CORNER_STEP.LIFT]);
    frame[offset + TILE_SLOT.SCALE] = 1;
    lightTile(frame, offset, addColors(scaleColor(marked, (1 - turned) * dip), scaleColor(GOLD, turned * dip)));
    frame[offset + TILE_SLOT.GLOW] = rowLight * ROW_LIGHT.GLOW + steps.corners * (CORNER_STEP.GLOW + beat * CORNER_STEP.BEAT_GLOW);
    markTile(frame, offset, {
        digit: hint.digit + PENCIL + steps.rows * PENCIL_GROWTH,
        ink: steps.marks,
        depth: MathUtils.lerp(PENCIL_DEPTH, CORNER_STEP.DEPTH, steps.corners)
    });
};

const writeEliminated = (
    frame: Float32Array,
    { base, beam, offset, x, y }: HintCellInterface,
    { hint, steps }: HintMomentInterface
): void => {
    const heat = steps.sweep * (1 - steps.cleared);
    const cool = (1 - heat) ** 2;
    const shown =
        steps.marks *
        MathUtils.lerp(MathUtils.lerp(CANDIDATE_INK.BRIGHT, CANDIDATE_INK.DIMMED, steps.rows), 1, steps.sweep) *
        (1 - steps.cleared);

    placeTile(frame, offset, [x, y, beam * BEAM.LIFT - steps.cleared * CLEARED.SINK]);
    frame[offset + TILE_SLOT.SCALE] = 1;
    lightTile(frame, offset, addColors(scaleColor(base, cool), scaleColor(EMBER, heat)));
    frame[offset + TILE_SLOT.GLOW] = heat * CLEARED.GLOW;
    markTile(frame, offset, { digit: hint.digit + PENCIL, ink: shown, depth: PENCIL_DEPTH });
};

const writePlain = (
    frame: Float32Array,
    { base, beam, isCandidate, offset, rowLight, value, x, y }: HintCellInterface,
    { hint, steps }: HintMomentInterface
): void => {
    placeTile(frame, offset, [x, y, beam * BEAM.PLAIN_LIFT]);
    frame[offset + TILE_SLOT.SCALE] = 1;
    lightTile(frame, offset, addColors(scaleColor(base, 1 - rowLight), scaleColor(ROW, rowLight)));
    frame[offset + TILE_SLOT.GLOW] = rowLight * ROW_LIGHT.GLOW + beam * BEAM.PLAIN_GLOW;
    markTile(frame, offset, {
        digit: isCandidate ? hint.digit + PENCIL : value,
        ink: isCandidate
            ? steps.marks * MathUtils.lerp(CANDIDATE_INK.BRIGHT, CANDIDATE_INK.DIMMED, steps.rows)
            : Number(value > 0) * GIVEN_INK,
        depth: PENCIL_DEPTH
    });
};

const writeCell = (frame: Float32Array, index: number, moment: HintMomentInterface): void => {
    const cell = readCell(index, moment);

    pitchTile(frame, cell.offset, 0);

    if (moment.hint.pattern.includes(index)) {
        writeCorner(frame, cell, moment);
    } else if (moment.hint.eliminated.includes(index)) {
        writeEliminated(frame, cell, moment);
    } else {
        writePlain(frame, cell, moment);
    }
};

export const writeHint = (frame: Float32Array, { hold, lean, nod, time }: StoryMomentInterface, hint: StoryDataInterface['hint']): void => {
    const moment: HintMomentInterface = {
        steps: readHintSteps(hold),
        beat: 0.5 + 0.5 * Math.sin(time * BEAT_SPEED),
        rows: new Set(hint.pattern.map(cell => Math.floor(cell / STORY_BOARD.SIZE))),
        columns: new Set(hint.pattern.map(cell => cell % STORY_BOARD.SIZE)),
        hint
    };

    parkTiles(frame);

    for (let cell = 0; cell < STORY_BOARD.CELLS; cell += 1) {
        writeCell(frame, cell, moment);
    }

    turnTiles(frame, {
        from: BOARD_START,
        to: BOARD_START + STORY_BOARD.CELLS,
        turn: new Euler(HINT_PITCH + nod * SWIVEL.NOD, HINT_YAW + lean * SWIVEL.LEAN + hold * SWIVEL.HOLD, 0, 'YXZ'),
        pivotY: 0
    });
};
