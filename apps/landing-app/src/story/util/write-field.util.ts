import { MathUtils } from 'three';

import { TILE_SLOT } from '../constant/tile-slot.constant.ts';
import { TILES } from '../constant/tiles.constant.ts';

import { bell } from './bell.util.ts';
import { clampUnit } from './clamp-unit.util.ts';
import { lightTile } from './light-tile.util.ts';
import { markTile } from './mark-tile.util.ts';
import { pitchTile } from './pitch-tile.util.ts';
import { placeTile } from './place-tile.util.ts';
import { readCubeDigit } from './read-cube-digit.util.ts';
import { smoothBetween } from './smooth-between.util.ts';

import type { StoryColorInterface } from '../interface/story-color.interface.ts';
import type { TileInterface } from '../interface/tile.interface.ts';

const FIELD_CENTER = 13;

const HORIZON = 12.5;
const BEND_RADIUS = 3.6;
const BEND_LENGTH = (Math.PI / 2) * BEND_RADIUS;
const SKY_BEND = 0.022;
const SUN = { x: 0, y: 0.6, radius: 3 } as const;
const SUN_COLOR = { red: 1, green: 0.1, blue: 0.006 } as const;
const EMBER = { red: 0.75, green: 0.1, blue: 0.04 } as const;
const NIGHT = { red: 0.06, green: 0.05, blue: 0.3 } as const;
const SKY_HEIGHT = 13;
const AMBER = { red: 1.05, green: 0.56, blue: 0.035 } as const;
const LEAST_AMBER = 0.09;
const DIGIT_CREST = 0.42;
const DIGIT_INK = 0.85;
const WIND = {
    ACROSS: 0.38,
    REACH: 0.34,
    SPEED: 1.15,
    SHARE: 0.62,
    GUST_ACROSS: 0.83,
    GUST_REACH: 0.21,
    GUST_SPEED: 0.8,
    GUST_SHARE: 0.3,
    CREST_GAIN: 0.7,
    CREST_BASE: 0.45
} as const;
const WHEAT = {
    ROWS: 14,
    FADE_FROM: 3,
    FAR_FADE: 0.62,
    DAY_SHADE: 0.62,
    DAY_CREST_SHADE: 0.75,
    DUSK_SHADE: 0.2,
    DUSK_CREST_SHADE: 0.7,
    GRAIN: 0.95,
    DAY_GREEN: 0.85,
    DAY_GREEN_GRAIN: 0.3,
    DUSK_GREEN: 0.6,
    DAY_GLOW: 0.36,
    DUSK_GLOW: 0.5,
    LEAST_GLOW: 0.4
} as const;
const SHIMMER = { SPEED: 0.35, SPEED_VARIANCE: 0.5, PHASE_SPAN: 6.28, GLOW: 0.35 } as const;
const SKY = {
    DAY_SHADE: 0.24,
    DAY_DEPTH: 0.8,
    DAY_CALM: 0.9,
    DAY_SHIMMER: 0.5,
    DUSK_SHADE: 0.16,
    DUSK_SHIMMER: 0.12,
    DUSK_CALM: 0.6,
    DUSK_VARIANCE: 0.8
} as const;
const SUNSET = {
    SOFT_OUTSIDE: 0.5,
    SOFT_INSIDE: 0.3,
    HALO_WIDTH: 16,
    HALO: 0.45,
    HALO_VARIANCE: 0.4,
    HAZE: 0.5,
    HAZE_BASE: 0.5,
    DIM_SUN: 0.35,
    CORE: 0.7,
    HALO_GLOW: 0.3,
    DISC_GLOW: 0.32,
    HEART_GLOW: 0.75,
    HEART_WIDTH: 4.5
} as const;
const SURFACE = {
    SPACING: 1.03,
    LIFT: 0.55,
    LIFT_REACH: 0.03,
    SWELL_SPEED: 0.6,
    SWELL_PHASE_SPAN: 6.28,
    SWELL: 0.14,
    WHEAT_DEPTH: 1.1,
    SKY_DEPTH: 0.5,
    GROUND_SCALE: 0.94
} as const;

interface TileLightInterface extends StoryColorInterface {
    readonly glow: number;
}

interface FieldMomentInterface {
    readonly time: number;
    readonly dusk: number;
    readonly sun: number;
}

interface SkyPointInterface {
    readonly height: number;
    readonly sun: number;
}

const readWind = (across: number, reach: number, time: number): number =>
    Math.sin(across * WIND.ACROSS + reach * WIND.REACH - time * WIND.SPEED) * WIND.SHARE +
    Math.sin(across * WIND.GUST_ACROSS - reach * WIND.GUST_REACH + time * WIND.GUST_SPEED) * WIND.GUST_SHARE;

const readCrest = (wind: number): number => clampUnit(wind * WIND.CREST_GAIN + WIND.CREST_BASE);

const readWheat = ({ color, row, seeds }: TileInterface, wind: number, dusk: number): TileLightInterface => {
    const crest = readCrest(wind);
    const near = 1 - WHEAT.FAR_FADE * smoothBetween(WHEAT.FADE_FROM, WHEAT.ROWS, row - HORIZON);
    const shade =
        MathUtils.lerp(WHEAT.DAY_SHADE + crest * WHEAT.DAY_CREST_SHADE, WHEAT.DUSK_SHADE + crest * WHEAT.DUSK_CREST_SHADE, dusk) * near;

    const grain = (LEAST_AMBER + color.red * WHEAT.GRAIN) * shade;

    return {
        red: AMBER.red * grain,
        green: AMBER.green * grain * MathUtils.lerp(WHEAT.DAY_GREEN + color.green * WHEAT.DAY_GREEN_GRAIN, WHEAT.DUSK_GREEN, dusk),
        blue: AMBER.blue * grain,
        glow: crest * crest * MathUtils.lerp(WHEAT.DAY_GLOW, WHEAT.DUSK_GLOW, dusk) * (WHEAT.LEAST_GLOW + seeds[1]) * near
    };
};

const readSky = (
    { color, seeds }: TileInterface,
    { dusk, sun, time }: FieldMomentInterface,
    point: SkyPointInterface
): TileLightInterface => {
    const shimmer = Math.max(0, Math.sin(time * (SHIMMER.SPEED + seeds[2] * SHIMMER.SPEED_VARIANCE) + seeds[0] * SHIMMER.PHASE_SPAN)) ** 3;
    const deep = 1 - clampUnit(point.height / SKY_HEIGHT);
    const shade = MathUtils.lerp(
        (SKY.DAY_SHADE + deep * SKY.DAY_DEPTH) * (SKY.DAY_CALM + shimmer * SKY.DAY_SHIMMER),
        (SKY.DUSK_SHADE + shimmer * SKY.DUSK_SHIMMER) * (SKY.DUSK_CALM + seeds[1] * SKY.DUSK_VARIANCE),
        dusk
    );
    const disc = smoothBetween(SUN.radius + SUNSET.SOFT_OUTSIDE, SUN.radius - SUNSET.SOFT_INSIDE, point.sun) * dusk;
    const halo = bell(point.sun - SUN.radius, SUNSET.HALO_WIDTH) * dusk * (SUNSET.HALO + seeds[0] * SUNSET.HALO_VARIANCE) * (1 - disc);
    const wide = deep ** 4 * dusk * SUNSET.HAZE * (SUNSET.HAZE_BASE + seeds[2]);
    const readTone = (channel: keyof StoryColorInterface): number =>
        MathUtils.lerp(
            MathUtils.lerp(color[channel], NIGHT[channel], dusk) * shade + EMBER[channel] * (halo + wide),
            SUN_COLOR[channel] * MathUtils.lerp(SUNSET.DIM_SUN, 1, sun),
            clampUnit(disc + halo * halo * SUNSET.CORE)
        );

    return {
        red: readTone('red'),
        green: readTone('green'),
        blue: readTone('blue'),
        glow: MathUtils.lerp(
            shimmer * SHIMMER.GLOW,
            halo * SUNSET.HALO_GLOW + disc * sun * (SUNSET.DISC_GLOW + SUNSET.HEART_GLOW * bell(point.sun, SUNSET.HEART_WIDTH)),
            dusk
        )
    };
};

export const writeField = (frame: Float32Array, moment: FieldMomentInterface): void => {
    const { dusk, time } = moment;

    for (const tile of TILES) {
        const { column, layer, offset, row, seeds, x, y } = tile;
        const across = column - FIELD_CENTER;
        const along = HORIZON - row;
        const bend = clampUnit((along + BEND_LENGTH / 2) / BEND_LENGTH) * (Math.PI / 2);
        const height = Math.max(0, along - BEND_LENGTH / 2);
        const reach = Math.max(0, -along - BEND_LENGTH / 2);
        const ground = Math.cos(bend);
        const wall = Math.sin(bend);
        const wind = readWind(across, reach, time);
        const lift =
            wind * ground * (SURFACE.LIFT + reach * SURFACE.LIFT_REACH) +
            (1 - ground) * Math.sin(time * SURFACE.SWELL_SPEED + seeds[0] * SURFACE.SWELL_PHASE_SPAN) * SURFACE.SWELL;
        const isWheat = along < 0;
        const light = isWheat
            ? readWheat(tile, wind, dusk)
            : readSky(tile, moment, { height: along, sun: Math.hypot(across - SUN.x, along - SUN.y) });

        placeTile(frame, offset, [
            across * SURFACE.SPACING,
            BEND_RADIUS * (1 - ground) + height * SURFACE.SPACING + lift * ground,
            reach * SURFACE.SPACING - BEND_RADIUS * wall + across * across * SKY_BEND * wall + lift * wall
        ]);
        frame[offset + TILE_SLOT.SCALE] = MathUtils.lerp(1, SURFACE.GROUND_SCALE, ground);
        pitchTile(frame, offset, bend - Math.PI / 2);

        lightTile(frame, offset, light);
        frame[offset + TILE_SLOT.GLOW] = light.glow;

        markTile(frame, offset, {
            digit: readCubeDigit(x, y, layer),
            ink: isWheat ? smoothBetween(DIGIT_CREST, 1, readCrest(wind)) * (1 - dusk) * DIGIT_INK : 0,
            depth: isWheat ? SURFACE.WHEAT_DEPTH : SURFACE.SKY_DEPTH
        });
    }
};
