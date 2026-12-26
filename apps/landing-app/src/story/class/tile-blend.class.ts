import { MathUtils, Quaternion, Vector3 } from 'three';

import { ECHO_LAYERS } from '../constant/echo-layers.constant.ts';
import { STORY_BOARD } from '../constant/story-board.constant.ts';
import { TILE_SLOT } from '../constant/tile-slot.constant.ts';
import { TILE_STRIDE } from '../constant/tile-stride.constant.ts';
import { TILES } from '../constant/tiles.constant.ts';
import { StoryFlightEnum } from '../enum/story-flight.enum.ts';
import { addAt } from '../util/add-at.util.ts';
import { clampUnit } from '../util/clamp-unit.util.ts';
import { readAt } from '../util/read-at.util.ts';
import { smoothBetween } from '../util/smooth-between.util.ts';

import type { TileInterface } from '../interface/tile.interface.ts';

const LAST_LAYER = 8;
const DRAWER_START = 12;
const DRAWER_TRAVEL = 13;
const STACK_TURN = 0.62;
const STACK_DROP = 2;
const STACK_RISE = 0.8;
const STACK_FORWARD = 3;
const STACK_RETREAT = 9;
const SLIDE_HOLD = 12;
const GROWN_AT = 0.3;
const DIGITS_LEAVE = 0.14;
const DIGITS_ARRIVE = 0.88;
const CLUES_LEFT = 0.72;
const SPARK = 0.15;
const ECHO_LEAVES = 0.18;
const SHEET_WAVE = { SKY: 0.62, HORIZON: 0.4, GROUND_SIDE: 0.12, GROUND_MIDDLE: 0 } as const;
const SHEET_ORDER = [
    SHEET_WAVE.SKY,
    SHEET_WAVE.SKY,
    SHEET_WAVE.SKY,
    SHEET_WAVE.HORIZON,
    SHEET_WAVE.HORIZON,
    SHEET_WAVE.HORIZON,
    SHEET_WAVE.GROUND_SIDE,
    SHEET_WAVE.GROUND_MIDDLE,
    SHEET_WAVE.GROUND_SIDE
] as const;
const SHEET_TRAVEL = 34;
const SKY_FALL = 0.6;
const HORIZON_DEPTH = 1.7;
const FACE_ON = { FROM: 0.4, TO: 0.6 } as const;
const EDGE_ON = { FROM: 0.24, TO: 0.26 } as const;
const CUBE_UP = { x: 0, y: 0.88, z: 0.48 } as const;
const STACK_LIFTED_AT = 0.55;
const STACK_APPROACHED_AT = 0.3;
const STAGGER = {
    [StoryFlightEnum.STACK]: 0.7,
    [StoryFlightEnum.DRAWER]: 0.35,
    [StoryFlightEnum.FLIP]: 0.4,
    [StoryFlightEnum.SPREAD]: 0.42
} as const;
const COLOR_SLOTS = [TILE_SLOT.RED, TILE_SLOT.GREEN, TILE_SLOT.BLUE] as const;
const PLAIN_SLOTS = [TILE_SLOT.SCALE, TILE_SLOT.GLOW, TILE_SLOT.DEPTH] as const;
const flipAxis = new Vector3(1, 0, 0);
const cubeUp = new Vector3().copy(CUBE_UP);
const place = new Vector3();
const endPlace = new Vector3();
const turn = new Quaternion();
const endTurn = new Quaternion();

interface BlendInterface {
    readonly from: Float32Array;
    readonly to: Float32Array;
    readonly amount: number;
    readonly flight: StoryFlightEnum;
}

const readOrder = ({ cell, layer }: TileInterface, flight: StoryFlightEnum): number => {
    switch (flight) {
        case StoryFlightEnum.STACK:
            return 1 - layer / LAST_LAYER;
        case StoryFlightEnum.DRAWER:
            return 1 - Math.abs(layer - STORY_BOARD.LAYER) / STORY_BOARD.LAYER;
        case StoryFlightEnum.FLIP:
            return cell / STORY_BOARD.CELLS;
        case StoryFlightEnum.SPREAD:
        default:
            return readAt(SHEET_ORDER, layer);
    }
};

const readOwnPlace = (frame: Float32Array, offset: number, target: Vector3): Vector3 =>
    target.fromArray(frame, offset + TILE_SLOT.PLACE_X).applyQuaternion(turn.fromArray(frame, offset + TILE_SLOT.TURN_X).invert());

const readWarmth = (frame: Float32Array, offset: number): number =>
    readAt(frame, offset + TILE_SLOT.RED) - readAt(frame, offset + TILE_SLOT.BLUE);

export class TileBlend {
    constructor(
        private readonly out: Float32Array,
        private readonly blend: BlendInterface
    ) {}

    apply(): void {
        const { amount, flight } = this.blend;
        const stagger = STAGGER[flight];
        const isStack = flight === StoryFlightEnum.STACK;

        for (const tile of TILES) {
            const { offset } = tile;
            const progress = clampUnit((amount - readOrder(tile, flight) * stagger) / (1 - stagger));
            const unit = MathUtils.smootherstep(isStack ? clampUnit(progress / STACK_TURN) : progress, 0, 1);

            if (flight === StoryFlightEnum.SPREAD && tile.layer !== ECHO_LAYERS[0]) {
                this.bringSheet(tile, unit);
            } else {
                this.moveTile(tile, unit);
            }

            if (isStack) {
                const above =
                    smoothBetween(0, STACK_LIFTED_AT, progress) *
                    (1 - smoothBetween(STACK_TURN, 1, progress)) *
                    (STACK_DROP + (LAST_LAYER - tile.layer) * STACK_RISE);

                addAt(this.out, offset + TILE_SLOT.PLACE_Y, CUBE_UP.y * above);
                addAt(
                    this.out,
                    offset + TILE_SLOT.PLACE_Z,
                    CUBE_UP.z * above +
                        Math.sin(unit * Math.PI) * STACK_FORWARD -
                        (1 - unit) * smoothBetween(0, STACK_APPROACHED_AT, amount) * STACK_RETREAT
                );
            }
        }
    }

    private moveTile(tile: TileInterface, unit: number): void {
        const { flight, from, to } = this.blend;
        const { offset } = tile;

        this.blendLight(tile, unit);
        this.blendMark(tile, unit);

        if (readAt(from, offset + TILE_SLOT.SCALE) > 0 && readAt(to, offset + TILE_SLOT.SCALE) === 0) {
            this.slideOut(tile, unit);
        } else {
            this.blendPose(tile, unit);

            if (readAt(from, offset + TILE_SLOT.SCALE) === 0) {
                this.out[offset + TILE_SLOT.SCALE] = readAt(to, offset + TILE_SLOT.SCALE) * smoothBetween(0, GROWN_AT, unit);
            }
        }

        if (flight === StoryFlightEnum.FLIP) {
            this.flipTile(tile, unit);
        }
    }

    private blendPose({ offset }: TileInterface, unit: number): void {
        const { from, to } = this.blend;
        const turnStart = offset + TILE_SLOT.TURN_X;

        readOwnPlace(from, offset, place).lerp(readOwnPlace(to, offset, endPlace), unit);
        turn.fromArray(from, turnStart).slerp(endTurn.fromArray(to, turnStart), unit).toArray(this.out, turnStart);
        place.applyQuaternion(turn).toArray(this.out, offset + TILE_SLOT.PLACE_X);
    }

    private slideOut({ layer, offset }: TileInterface, unit: number): void {
        const { from } = this.blend;
        const above = STORY_BOARD.LAYER - layer;
        const travel = (Math.sign(above) * DRAWER_START + above * DRAWER_TRAVEL) * unit;

        this.out[offset + TILE_SLOT.SCALE] = readAt(from, offset + TILE_SLOT.SCALE) * (1 - unit ** SLIDE_HOLD);
        turn.fromArray(from, offset + TILE_SLOT.TURN_X).toArray(this.out, offset + TILE_SLOT.TURN_X);
        place
            .fromArray(from, offset + TILE_SLOT.PLACE_X)
            .addScaledVector(cubeUp, travel)
            .toArray(this.out, offset + TILE_SLOT.PLACE_X);
    }

    private bringSheet({ layer, offset }: TileInterface, unit: number): void {
        const { amount, from, to } = this.blend;
        const isLeaving = amount < ECHO_LEAVES;
        const source = isLeaving ? from : to;
        const column = (layer % STORY_BOARD.BOX_SIZE) - 1;
        const row = Math.floor(layer / STORY_BOARD.BOX_SIZE);
        const away = isLeaving ? 0 : (1 - unit) * SHEET_TRAVEL;
        const isSky = row === 0;
        const isGround = row === 2;

        for (let slot = 0; slot < TILE_STRIDE; slot += 1) {
            this.out[offset + slot] = readAt(source, offset + slot);
        }

        addAt(this.out, offset + TILE_SLOT.PLACE_X, isGround ? column * away : 0);
        addAt(this.out, offset + TILE_SLOT.PLACE_Y, isSky ? away * SKY_FALL : 0);
        addAt(this.out, offset + TILE_SLOT.PLACE_Z, isSky || isGround ? 0 : -away * HORIZON_DEPTH);
        this.out[offset + TILE_SLOT.SCALE] =
            readAt(source, offset + TILE_SLOT.SCALE) * (isLeaving ? 1 - smoothBetween(0, ECHO_LEAVES, amount) : 1);
    }

    private flipTile({ offset }: TileInterface, unit: number): void {
        turn.setFromAxisAngle(flipAxis, unit * Math.PI * 2)
            .premultiply(endTurn.fromArray(this.out, offset + TILE_SLOT.TURN_X))
            .toArray(this.out, offset + TILE_SLOT.TURN_X);
    }

    private blendLight({ offset, seeds }: TileInterface, unit: number): void {
        const { flight, from, to } = this.blend;
        const { FROM, TO } = flight === StoryFlightEnum.FLIP ? EDGE_ON : FACE_ON;
        const isTurning = readWarmth(from, offset) * readWarmth(to, offset) < 0;
        const share = isTurning ? smoothBetween(FROM, TO, unit) : unit;

        for (const slot of COLOR_SLOTS) {
            this.out[offset + slot] = MathUtils.lerp(readAt(from, offset + slot), readAt(to, offset + slot), share);
        }

        for (const slot of PLAIN_SLOTS) {
            this.out[offset + slot] = MathUtils.lerp(readAt(from, offset + slot), readAt(to, offset + slot), unit);
        }

        addAt(this.out, offset + TILE_SLOT.GLOW, Math.sin(unit * Math.PI) * SPARK * seeds[1] * Number(flight !== StoryFlightEnum.STACK));
    }

    private blendMark({ offset }: TileInterface, unit: number): void {
        const { amount, flight, from, to } = this.blend;

        if (flight === StoryFlightEnum.DRAWER) {
            const kept = readAt(to, offset + TILE_SLOT.SCALE) > 0 ? readAt(to, offset + TILE_SLOT.INK) : 1;

            this.out[offset + TILE_SLOT.DIGIT] = readAt(from, offset + TILE_SLOT.DIGIT);
            this.out[offset + TILE_SLOT.INK] =
                readAt(from, offset + TILE_SLOT.INK) * MathUtils.lerp(1, kept, smoothBetween(CLUES_LEFT, 1, unit));

            return;
        }

        if (flight === StoryFlightEnum.STACK) {
            this.out[offset + TILE_SLOT.DIGIT] = readAt(to, offset + TILE_SLOT.DIGIT);
            this.out[offset + TILE_SLOT.INK] = Math.max(
                readAt(from, offset + TILE_SLOT.INK) * (1 - smoothBetween(0, DIGITS_LEAVE, amount)),
                readAt(to, offset + TILE_SLOT.INK) * smoothBetween(DIGITS_ARRIVE, 1, amount)
            );

            return;
        }

        const isSpread = flight === StoryFlightEnum.SPREAD;
        const source = isSpread || unit < 0.5 ? from : to;

        this.out[offset + TILE_SLOT.DIGIT] = readAt(source, offset + TILE_SLOT.DIGIT);
        this.out[offset + TILE_SLOT.INK] =
            readAt(source, offset + TILE_SLOT.INK) * (isSpread ? 1 - smoothBetween(0, DIGITS_LEAVE, amount) : Math.abs(2 * unit - 1));
    }
}
