import { Vector3 } from 'three';

import { STORY_BOARD } from '../constant/story-board.constant.ts';
import { STORY_SCENES } from '../constant/story-scenes.constant.ts';
import { TILE_COUNT } from '../constant/tile-count.constant.ts';
import { TILE_SLOT } from '../constant/tile-slot.constant.ts';
import { TILE_STRIDE } from '../constant/tile-stride.constant.ts';
import { TILES } from '../constant/tiles.constant.ts';
import { StoryFlightEnum } from '../enum/story-flight.enum.ts';
import { StorySceneEnum } from '../enum/story-scene.enum.ts';
import { addAt } from '../util/add-at.util.ts';
import { bell } from '../util/bell.util.ts';
import { clampUnit } from '../util/clamp-unit.util.ts';
import { readAt } from '../util/read-at.util.ts';
import { readLevel } from '../util/read-level.util.ts';
import { smoothBetween } from '../util/smooth-between.util.ts';
import { writeBoard } from '../util/write-board.util.ts';
import { writeCube } from '../util/write-cube.util.ts';
import { writeField } from '../util/write-field.util.ts';
import { writeHint } from '../util/write-hint.util.ts';
import { writeLevels } from '../util/write-levels.util.ts';

import { TileBlend } from './tile-blend.class.ts';

import type { StoryDataInterface } from '../interface/story-data.interface.ts';
import type { StoryInputInterface } from '../interface/story-input.interface.ts';
import type { StoryMomentInterface } from '../interface/story-moment.interface.ts';
import type { StoryPositionInterface } from '../interface/story-position.interface.ts';
import type { Matrix4, Vector2Like } from 'three';

const FRAME_LENGTH = TILE_COUNT * TILE_STRIDE;
const FLIGHTS = {
    [StorySceneEnum.FIELD]: StoryFlightEnum.STACK,
    [StorySceneEnum.CUBE]: StoryFlightEnum.DRAWER,
    [StorySceneEnum.BOARD]: StoryFlightEnum.FLIP,
    [StorySceneEnum.HINT]: StoryFlightEnum.FLIP,
    [StorySceneEnum.LEVELS]: StoryFlightEnum.SPREAD,
    [StorySceneEnum.DUSK]: StoryFlightEnum.SPREAD
} as const;
const PULSE = { SPEED: 1.5, LIFE: 1.6, WIDTH: 0.016, STRENGTH: 0.9 } as const;
const HEAT = {
    COOLING: 1.9,
    HEATING: 16,
    VISIBLE: 0.003,
    PUSH: 0.9,
    LIFT: 0.75,
    GLOW: 0.6,
    BLUE: 0.05,
    GREEN: 0.04,
    RED: 0.03
} as const;
const TOUCH_WIDTH = 0.05;
const SUNRISE = 0.82;
const TOUCH_INK = 2.5;
const BOARD_SCENE = STORY_SCENES.findIndex(({ scene }) => scene === StorySceneEnum.BOARD);

const readTouch = (screen: Vector2Like, aspect: number, input: StoryInputInterface): number => {
    const touch = bell(Math.hypot((screen.x - input.pointerX) * aspect, screen.y - input.pointerY), TOUCH_WIDTH) * input.pointerForce;
    const pulseDistance = Math.hypot((screen.x - input.pulseX) * aspect, screen.y - input.pulseY);
    const pulse =
        input.pulseAge < PULSE.LIFE
            ? bell(pulseDistance - input.pulseAge * PULSE.SPEED, PULSE.WIDTH) * PULSE.STRENGTH * clampUnit(1 - input.pulseAge / PULSE.LIFE)
            : 0;

    return Math.max(touch, pulse);
};

const readMoment = (hold: number, arrival: number, input: StoryInputInterface): StoryMomentInterface => ({
    time: input.time,
    hold,
    level: readLevel(hold),
    placed: input.placed,
    lean: input.pointerX,
    nod: -input.pointerY,
    spin: input.spin,
    sun: smoothBetween(SUNRISE, 1, arrival)
});

export class StoryTiles {
    readonly frame = new Float32Array(FRAME_LENGTH);

    private readonly from = new Float32Array(FRAME_LENGTH);
    private readonly to = new Float32Array(FRAME_LENGTH);
    private readonly heat = new Float32Array(TILE_COUNT);

    private readonly screen = new Vector3();

    private isOpenField = true;
    private lift = 1;

    constructor(private readonly data: StoryDataInterface) {}

    pose(position: StoryPositionInterface, input: StoryInputInterface): void {
        const { hold, index, next, scene, transit } = position;

        this.lift = Math.min(1, Math.abs(index + transit - BOARD_SCENE));
        this.isOpenField = transit === 0 && scene === StorySceneEnum.FIELD;

        if (transit === 0) {
            this.write(this.frame, scene, readMoment(hold, 1, input));

            return;
        }

        this.write(this.from, scene, readMoment(1, 1, input));
        this.write(this.to, next, readMoment(0, transit, input));
        new TileBlend(this.frame, {
            from: this.from,
            to: this.to,
            amount: transit,
            flight: FLIGHTS[scene]
        }).apply();
    }

    warm(viewProjection: Matrix4, aspect: number, input: StoryInputInterface): void {
        const cooling = Math.exp(-input.delta * HEAT.COOLING);
        const heating = 1 - Math.exp(-input.delta * HEAT.HEATING);

        for (const { index, offset } of TILES) {
            const screen = this.project(viewProjection, offset);
            const target = readTouch(screen, aspect, input);
            const last = readAt(this.heat, index);

            const heat = target > last ? last + (target - last) * heating : last * cooling;

            this.heat[index] = heat;
            this.applyHeat(offset, heat);

            if (this.isOpenField) {
                this.frame[offset + TILE_SLOT.INK] = Math.max(readAt(this.frame, offset + TILE_SLOT.INK), clampUnit(heat * TOUCH_INK));
            }
        }
    }

    findCell(viewProjection: Matrix4, aspect: number, { x, y }: Vector2Like): number {
        let best = 0;
        let bestDistance = Infinity;

        for (let cell = 0; cell < STORY_BOARD.CELLS; cell += 1) {
            const screen = this.project(viewProjection, (STORY_BOARD.LAYER * STORY_BOARD.CELLS + cell) * TILE_STRIDE);
            const distance = Math.hypot((screen.x - x) * aspect, screen.y - y);

            if (distance < bestDistance) {
                best = cell;
                bestDistance = distance;
            }
        }

        return best;
    }

    private project(viewProjection: Matrix4, offset: number): Vector3 {
        return this.screen.fromArray(this.frame, offset + TILE_SLOT.PLACE_X).applyMatrix4(viewProjection);
    }

    private applyHeat(offset: number, heat: number): void {
        if (heat > HEAT.VISIBLE) {
            addAt(this.frame, offset + TILE_SLOT.PLACE_Z, heat * HEAT.PUSH);
            addAt(this.frame, offset + TILE_SLOT.PLACE_Y, heat * HEAT.LIFT * this.lift);
            addAt(this.frame, offset + TILE_SLOT.GLOW, heat * HEAT.GLOW);
            addAt(this.frame, offset + TILE_SLOT.BLUE, heat * HEAT.BLUE);
            addAt(this.frame, offset + TILE_SLOT.GREEN, heat * HEAT.GREEN);
            addAt(this.frame, offset + TILE_SLOT.RED, heat * HEAT.RED);
        }
    }

    private write(frame: Float32Array, scene: StorySceneEnum, moment: StoryMomentInterface): void {
        switch (scene) {
            case StorySceneEnum.CUBE:
                writeCube(frame, moment);
                break;
            case StorySceneEnum.BOARD:
                writeBoard(frame, moment, this.data.opening);
                break;
            case StorySceneEnum.HINT:
                writeHint(frame, moment, this.data.hint);
                break;
            case StorySceneEnum.LEVELS:
                writeLevels(frame, moment, this.data.levels);
                break;
            case StorySceneEnum.FIELD:
            case StorySceneEnum.DUSK:
            default:
                writeField(frame, {
                    time: moment.time,
                    dusk: Number(scene === StorySceneEnum.DUSK),
                    sun: moment.sun
                });
        }
    }
}
