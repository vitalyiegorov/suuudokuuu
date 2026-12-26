import { MathUtils, PerspectiveCamera, Vector3 } from 'three';

import { LEVEL_COUNT } from '../constants/tile-layout.constant';
import { StorySceneEnum } from '../enums/story-scene.enum';
import { readLevel } from '../utils/read-level.util';
import { clampUnit } from '../utils/story-math.util';

import type { StoryInputInterface } from '../interfaces/story-input.interface';
import type { StoryPositionInterface } from '../interfaces/story-position.interface';
import type { StorySizeInterface } from '../interfaces/story-size.interface';

interface StoryShotInterface {
    readonly look: { readonly x: number; readonly y: number; readonly z: number };
    readonly from: { readonly x: number; readonly y: number; readonly z: number };
    readonly fieldOfView: number;
    readonly width: number;
    readonly height: number;
    readonly isCover: boolean;
    readonly wideShift: { readonly x: number; readonly y: number };
    readonly tallShift: number;
}

const TALL_ASPECT = 0.95;
const TOP_MARGIN = 0.1;
const BOARD_LIFT = 0.075;
const LEAST_ROOM = 0.2;
const USUAL_ROOM = 0.6;
const TRANSIT_CENTERING = 0.9;
const GROUND_CENTERING = 2.1;
const CENTERED_UNTIL = 0.78;
const FINALE_LIFT = 1.4;
const FINALE_STEP_BACK = 0.12;
const SWAY = { ACROSS: 0.9, UP: 0.5 } as const;
const TALL_STEP_BACK = 0.2;
const WIDE_SHARE = 0.62;
const STORY_SHOTS: Readonly<Record<StorySceneEnum, StoryShotInterface>> = {
    [StorySceneEnum.FIELD]: {
        look: { x: 0, y: 4.6, z: 0 },
        from: { x: 0, y: 0.13, z: 1 },
        fieldOfView: 40,
        width: 25,
        height: 16.5,
        isCover: true,
        wideShift: { x: 0, y: 0.04 },
        tallShift: 0.16
    },
    [StorySceneEnum.CUBE]: {
        look: { x: 0, y: 0, z: 0 },
        from: { x: 0, y: 0.06, z: 1 },
        fieldOfView: 26,
        width: 16,
        height: 19,
        isCover: false,
        wideShift: { x: 0.34, y: 0 },
        tallShift: 0.26
    },
    [StorySceneEnum.BOARD]: {
        look: { x: 0, y: 0, z: 0 },
        from: { x: 0, y: 0, z: 1 },
        fieldOfView: 26,
        width: 11,
        height: 12,
        isCover: false,
        wideShift: { x: 0.36, y: -0.02 },
        tallShift: 0.27
    },
    [StorySceneEnum.HINT]: {
        look: { x: 0, y: -0.2, z: 0.4 },
        from: { x: 0, y: 0.08, z: 1 },
        fieldOfView: 34,
        width: 11.8,
        height: 11,
        isCover: false,
        wideShift: { x: 0.4, y: 0 },
        tallShift: 0.3
    },
    [StorySceneEnum.LEVELS]: {
        look: { x: 0, y: 0.4, z: 0 },
        from: { x: 0, y: 0.12, z: 1 },
        fieldOfView: 40,
        width: 12.2,
        height: 13.5,
        isCover: false,
        wideShift: { x: 0.38, y: 0 },
        tallShift: 0.34
    },
    [StorySceneEnum.DUSK]: {
        look: { x: 0, y: 5.3, z: 0 },
        from: { x: 0, y: 0.18, z: 1 },
        fieldOfView: 40,
        width: 25,
        height: 17.5,
        isCover: true,
        wideShift: { x: 0, y: 0.02 },
        tallShift: 0.18
    }
};

interface FramingInterface {
    readonly look: Vector3;
    readonly eye: Vector3;
    readonly fieldOfView: number;
    readonly shiftX: number;
    readonly shiftY: number;
}

export class StoryCamera {
    readonly camera = new PerspectiveCamera();
    readonly center = { x: 0, y: 0 };
    distance = 0;

    private aspect = 1;
    private direction = 1;
    private rooms: readonly number[] = [];

    resize({ height, isMirrored, rooms, width }: StorySizeInterface): void {
        this.aspect = width / height;
        this.rooms = rooms;
        this.direction = isMirrored ? -1 : 1;
    }

    follow({ hold, index, next, scene, transit }: StoryPositionInterface, input: StoryInputInterface): void {
        const from = this.frame(scene, transit > 0 ? 1 : hold, this.rooms[index]);
        const to = transit > 0 ? this.frame(next, 0, this.rooms[index + 1]) : from;
        const amount = MathUtils.smootherstep(transit, 0, 1);

        this.move(from.eye, to.eye, amount, input);
        this.center.x = MathUtils.lerp(from.shiftX, to.shiftX, amount);
        const centering =
            (STORY_SHOTS[next].isCover ? GROUND_CENTERING : TRANSIT_CENTERING) * Math.sin(Math.min(1, transit / CENTERED_UNTIL) * Math.PI);
        this.center.y = MathUtils.lerp(from.shiftY, to.shiftY, amount) * (1 - centering);
        this.stepBack(from.look.lerp(to.look, amount), STORY_SHOTS[next].isCover ? 0 : Math.sin(transit * Math.PI));
        this.aim(from.look, MathUtils.lerp(from.fieldOfView, to.fieldOfView, amount));
        this.project();
    }

    private move(from: Vector3, to: Vector3, amount: number, { pointerX, pointerY }: StoryInputInterface): void {
        const { position } = this.camera;

        position.lerpVectors(from, to, amount);
        position.x += pointerX * SWAY.ACROSS;
        position.y += pointerY * SWAY.UP;
    }

    private stepBack(look: Vector3, amount: number): void {
        if (this.aspect < TALL_ASPECT) {
            this.camera.position
                .sub(look)
                .multiplyScalar(1 + amount * TALL_STEP_BACK)
                .add(look);
        }
    }

    private aim(look: Vector3, fieldOfView: number): void {
        const { camera } = this;

        camera.up.set(0, 1, 0);
        camera.lookAt(look);
        this.distance = camera.position.distanceTo(look);
        camera.fov = fieldOfView;
        camera.aspect = this.aspect;
        camera.near = 1;
        camera.far = 200;
    }

    private project(): void {
        const { camera } = this;

        camera.updateProjectionMatrix();
        camera.projectionMatrix.elements[8] = -this.center.x;
        camera.projectionMatrix.elements[9] = -this.center.y;
        camera.updateMatrixWorld();
    }

    private frame(scene: StorySceneEnum, hold: number, clear = USUAL_ROOM): FramingInterface {
        const { fieldOfView, from, height, isCover, look, tallShift, wideShift, width } = STORY_SHOTS[scene];
        const isTall = this.aspect < TALL_ASPECT;
        const room = Math.max(LEAST_ROOM, clear - TOP_MARGIN);
        const slope = 2 * Math.tan(MathUtils.degToRad(fieldOfView / 2));
        const byWidth = width / (slope * this.aspect * (isTall ? 1 : WIDE_SHARE));
        const byHeight = height / (slope * (isTall ? room : 1));
        const distance = isCover ? Math.min(width / (slope * this.aspect), height / slope) : Math.max(byWidth, byHeight);
        const isLevels = scene === StorySceneEnum.LEVELS;
        const lookAt = new Vector3().copy(look);
        const finale = isLevels ? clampUnit(readLevel(hold) - LEVEL_COUNT + 2) : 0;
        lookAt.y += finale * FINALE_LIFT;

        const shift = isTall ? { x: 0, y: isCover ? tallShift : 1 - 2 * (TOP_MARGIN + room / 2) + BOARD_LIFT } : wideShift;

        return {
            look: lookAt,
            eye: new Vector3()
                .copy(from)
                .normalize()
                .multiplyScalar(distance * (1 + finale * FINALE_STEP_BACK))
                .add(lookAt),
            fieldOfView,
            shiftX: shift.x * this.direction,
            shiftY: shift.y
        };
    }
}
