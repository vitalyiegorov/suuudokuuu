import { GRID_VISION } from '../../@generic/constant/grid-vision.constant.ts';
import { LINE_STRIP_LENGTH } from '../constant/line-strip-length.constant.ts';

import { measureLineProfile } from './measure-line-profile.util.ts';

import type { BinaryImageInterface } from '../../image/interface/binary-image.interface.ts';
import type { PointInterface } from '../interface/point.interface.ts';

const { CELL_SIZE, GRID_SIZE, LINE_BAND, PIXEL_CENTER, WARPED_GRID_SIZE } = GRID_VISION;
const FIRST_STRIP_CENTER = LINE_STRIP_LENGTH / 2;
const LAST_STRIP_CENTER = WARPED_GRID_SIZE - LINE_STRIP_LENGTH / 2;
const MINIMUM_VISIBLE_GRID_RATIO = 0.7;
const MAXIMUM_PITCH = CELL_SIZE / MINIMUM_VISIBLE_GRID_RATIO;
const MINIMUM_PITCH_RATIO = 0.9;
const MINIMUM_PITCH = CELL_SIZE * MINIMUM_PITCH_RATIO;
const PITCH_STEP = 0.25;
const BOX_SIZE = 3;
const BOX_LINE_WEIGHT = 2;
const GRID_END_SLACK = 15;

const sumLineBand = (profile: Float32Array, center: number, weigh: (position: number) => number): number => {
    let sum = 0;

    for (let position = Math.max(0, center - LINE_BAND); position <= Math.min(WARPED_GRID_SIZE - 1, center + LINE_BAND); position += 1) {
        sum += (profile[position] ?? 0) * weigh(position);
    }

    return sum;
};

const findLineComb = (profile: Float32Array) => {
    const smoothed = profile.map((_, center) => sumLineBand(profile, center, position => LINE_BAND + 1 - Math.abs(position - center)));
    const lineCount = GRID_SIZE;
    const boxSize = BOX_SIZE;
    const boxWeight = BOX_LINE_WEIGHT;
    const size = WARPED_GRID_SIZE;
    const pixelCenter = PIXEL_CENTER;
    let bestStart = 0;
    let bestPitch: number = CELL_SIZE;
    let bestScore = -Infinity;

    for (let pitch = MINIMUM_PITCH; pitch <= MAXIMUM_PITCH; pitch += PITCH_STEP) {
        for (let start = size - GRID_END_SLACK - lineCount * pitch; start <= GRID_END_SLACK; start += 1) {
            let score = 0;

            for (let line = 0; line <= lineCount; line += 1) {
                const rounding = start + line * pitch + pixelCenter;

                if (rounding >= 0 && rounding < size) {
                    score += (smoothed[rounding - (rounding % 1)] ?? 0) * (line % boxSize === 0 ? boxWeight : 1);
                }
            }

            if (score > bestScore) {
                bestStart = start;
                bestPitch = pitch;
                bestScore = score;
            }
        }
    }

    return { start: bestStart, pitch: bestPitch };
};

const fitGridEdges = (mask: BinaryImageInterface, isVertical: boolean, stripCenter: number) => {
    const profile = measureLineProfile(mask, isVertical, stripCenter);
    const comb = findLineComb(profile);
    const lines = Array.from({ length: GRID_SIZE - 1 }, (_, index) => {
        const line = index + 1;
        const center = Math.round(comb.start + line * comb.pitch);
        const weight = sumLineBand(profile, center, () => 1);

        return { line, weight, position: sumLineBand(profile, center, position => position) / weight };
    }).filter(({ weight }) => weight >= LINE_STRIP_LENGTH);
    const lineSum = lines.reduce((total, { line }) => total + line, 0);
    const positionSum = lines.reduce((total, { position }) => total + position, 0);
    const spread = lines.reduce((total, { line }) => total + (line * lines.length - lineSum) ** 2, 0);
    const pitch =
        spread > 0
            ? lines.reduce((total, { line, position }) => total + (line * lines.length - lineSum) * position, 0) * (lines.length / spread)
            : comb.pitch;
    const start = spread > 0 ? (positionSum - pitch * lineSum) / lines.length : comb.start;

    return { start: start + PIXEL_CENTER, end: start + GRID_SIZE * pitch + PIXEL_CENTER };
};

const fitSide = (firstPosition: number, lastPosition: number) => {
    const slope = (lastPosition - firstPosition) / (LAST_STRIP_CENTER - FIRST_STRIP_CENTER);

    return { slope, intercept: firstPosition - slope * FIRST_STRIP_CENTER };
};

const fitGridSides = (mask: BinaryImageInterface, isVertical: boolean) => {
    const first = fitGridEdges(mask, isVertical, FIRST_STRIP_CENTER);
    const last = fitGridEdges(mask, isVertical, LAST_STRIP_CENTER);

    return [fitSide(first.start, last.start), fitSide(first.end, last.end)] as const;
};

export const fitGridCorners = (mask: BinaryImageInterface): PointInterface[] => {
    const [top, bottom] = fitGridSides(mask, false);
    const [left, right] = fitGridSides(mask, true);

    return (
        [
            [top, left],
            [top, right],
            [bottom, right],
            [bottom, left]
        ] as const
    ).map(([horizontal, vertical]) => {
        const y = (horizontal.intercept + horizontal.slope * vertical.intercept) / (1 - horizontal.slope * vertical.slope);

        return { x: vertical.intercept + vertical.slope * y, y };
    });
};
