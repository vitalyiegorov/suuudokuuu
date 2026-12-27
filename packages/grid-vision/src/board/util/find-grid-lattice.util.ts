import { GRID_VISION } from '../../@generic/constant/grid-vision.constant.ts';
import { RIDGE } from '../constant/ridge.constant.ts';

import { findRidges } from './find-ridges.util.ts';

import type { GrayImageInterface } from '../../image/interface/gray-image.interface.ts';
import type { PointInterface } from '../interface/point.interface.ts';

const { GRID_SIZE, PIXEL_CENTER } = GRID_VISION;
const LINE_COUNT = GRID_SIZE + 1;
const BOX_SIZE = 3;
const BOX_LINE_WEIGHT = 2;
const CELL_LINE_WEIGHT = 0.5;
const CELL_CENTER_WEIGHT = 0.75;
const MINIMUM_SIDE_RATIO = 0.25;
const MAXIMUM_SIDE_RATIO = 1.05;
const PITCH_STEP = 0.25;
const PITCH_TOLERANCE = 0.08;
const CANDIDATE_COUNT = 3;
const SMALLER_PITCH_MARGIN = 0.05;
const MINIMUM_CONTRAST = 0.3;
const CONFIDENT_CONTRAST = 0.55;
const MINIMUM_VISIBLE_RATIO = 0.65;
const VISIBLE_LINE_QUANTILE = 0.75;
const OUTSIDE_LINE_PENALTY = 1;
const VISIBLE_SIDE_BONUS = 0.2;
const LINE_REACH = 1;
const REFINE_WINDOW_RATIO = 0.2;
const REFINE_MINIMUM_WEIGHT = 0.3;
const REFINE_PASSES = 2;

interface ProfileInterface {
    readonly lines: Float32Array;
    readonly frame: Float32Array;
}

interface CombInterface {
    readonly start: number;
    readonly pitch: number;
    readonly score: number;
}

const readBand = (profile: Float32Array, position: number, reach = 1): number => {
    const center = Math.round(position);
    let strongest = 0;

    for (let offset = -reach; offset <= reach; offset += 1) {
        strongest = Math.max(strongest, profile[center + offset] ?? 0);
    }

    return strongest;
};

const spreadBands = (profile: Float32Array): Float32Array => {
    const bands = new Float32Array(profile.length + 2 * LINE_REACH);

    const bandCount = profile.length + 2 * LINE_REACH;

    for (let index = 0; index < bandCount; index += 1) {
        bands[index] = readBand(profile, index - LINE_REACH, LINE_REACH);
    }

    return bands;
};

const scoreComb = ({ lines, frame }: ProfileInterface, start: number, pitch: number): number => {
    const { round } = Math;
    const { length } = lines;
    let score = 0;

    for (let line = 0; line <= GRID_SIZE; line += 1) {
        const linePosition = round(start + line * pitch) + LINE_REACH;
        const profile = line === 0 || line === GRID_SIZE ? frame : lines;
        const strength = linePosition >= 0 && linePosition < length ? (profile[linePosition] ?? 0) : 0;

        score += (line % BOX_SIZE === 0 ? BOX_LINE_WEIGHT : CELL_LINE_WEIGHT) * strength;

        if (line < GRID_SIZE) {
            const cellPosition = round(start + (line + PIXEL_CENTER) * pitch) + LINE_REACH;

            score -= CELL_CENTER_WEIGHT * (cellPosition >= 0 && cellPosition < length ? (lines[cellPosition] ?? 0) : 0);
        }
    }

    return score;
};

const findSimilarComb = (combs: readonly CombInterface[], start: number, pitch: number): number => {
    for (let index = 0; index < combs.length; index += 1) {
        const comb = combs[index];

        if (comb) {
            const startGap = comb.start - start;
            const pitchGap = comb.pitch - pitch;
            const halfPitch = comb.pitch / 2;
            const pitchSlack = comb.pitch * PITCH_TOLERANCE;

            if (startGap <= halfPitch && -startGap <= halfPitch && pitchGap <= pitchSlack && -pitchGap <= pitchSlack) {
                return index;
            }
        }
    }

    return -1;
};

const findCombs = (profile: ProfileInterface, minimumPitch: number, maximumPitch: number): CombInterface[] => {
    const { length } = profile.lines;
    const banded = { lines: spreadBands(profile.lines), frame: spreadBands(profile.frame) };
    const combs: CombInterface[] = [];

    for (let pitch = maximumPitch; pitch >= minimumPitch; pitch -= PITCH_STEP) {
        for (let start = -pitch; start + (GRID_SIZE - 1) * pitch < length; start += 1) {
            const score = scoreComb(banded, start, pitch);
            const similar = findSimilarComb(combs, start, pitch);
            const weakest = similar === -1 && combs.length === CANDIDATE_COUNT ? combs.length - 1 : similar;
            const isBetter =
                weakest === -1 || score > (combs[weakest]?.score ?? 0) + SMALLER_PITCH_MARGIN * Math.abs(combs[weakest]?.score ?? 0);

            if (isBetter) {
                combs.splice(weakest === -1 ? combs.length : weakest, weakest === -1 ? 0 : 1, { start, pitch, score });
                combs.sort((first, second) => second.score - first.score);
            }
        }
    }

    return combs;
};

const sightLines = (profile: Float32Array, comb: CombInterface) => {
    const window = Math.max(LINE_REACH + 1, Math.round(comb.pitch * REFINE_WINDOW_RATIO));

    return Array.from({ length: LINE_COUNT }, (_, line) => {
        const center = Math.round(comb.start + line * comb.pitch);
        let weight = 0;
        let moment = 0;

        for (let position = center - window; position <= center + window; position += 1) {
            weight += profile[position] ?? 0;
            moment += (profile[position] ?? 0) * position;
        }

        return { line, weight, centroid: moment / Math.max(weight, Number.EPSILON) };
    }).filter(sighting => sighting.weight >= REFINE_MINIMUM_WEIGHT);
};

const refineComb = ({ lines: profile }: ProfileInterface, comb: CombInterface): CombInterface => {
    let refined = comb;

    for (let pass = 0; pass < REFINE_PASSES; pass += 1) {
        const sightings = sightLines(profile, refined);
        const weightSum = sightings.reduce((total, sighting) => total + sighting.weight, 0);
        const lineSum = sightings.reduce((total, sighting) => total + sighting.weight * sighting.line, 0);
        const positionSum = sightings.reduce((total, sighting) => total + sighting.weight * sighting.centroid, 0);
        const lineSquareSum = sightings.reduce((total, sighting) => total + sighting.weight * sighting.line * sighting.line, 0);
        const linePositionSum = sightings.reduce((total, sighting) => total + sighting.weight * sighting.line * sighting.centroid, 0);
        const spread = weightSum * lineSquareSum - lineSum * lineSum;
        const pitch = spread > 0 ? (weightSum * linePositionSum - lineSum * positionSum) / spread : refined.pitch;
        const isPlausible = weightSum > 0 && Math.abs(pitch - comb.pitch) <= comb.pitch * PITCH_TOLERANCE;

        refined = isPlausible ? { ...refined, pitch, start: (positionSum - pitch * lineSum) / weightSum } : refined;
    }

    return refined;
};

const measureContrast = (profile: ProfileInterface, comb: CombInterface): number => {
    let lines = 0;
    let centers = 0;

    for (let line = 0; line < LINE_COUNT; line += 1) {
        const position = comb.start + line * comb.pitch;

        lines +=
            (readBand(profile.lines, position, LINE_REACH) -
                (position < 0 || position > profile.lines.length - 1 ? OUTSIDE_LINE_PENALTY : 0)) /
            LINE_COUNT;
        centers += line < GRID_SIZE ? readBand(profile.lines, comb.start + (line + PIXEL_CENTER) * comb.pitch) / GRID_SIZE : 0;
    }

    return lines - centers;
};

const measureLineVisibility = ({ lines: profile }: ProfileInterface, across: CombInterface): number => {
    const levels = Array.from({ length: LINE_COUNT }, (_, line) => readBand(profile, across.start + line * across.pitch));

    levels.sort((first, second) => first - second);

    return levels[Math.floor(VISIBLE_LINE_QUANTILE * LINE_COUNT)] ?? 0;
};

const findOuterCells = (along: CombInterface) =>
    [0, GRID_SIZE - 1].map(cell => ({ start: along.start + cell * along.pitch, pitch: along.pitch / GRID_SIZE }));

class GridRidges {
    private readonly lineCount: number;
    private readonly length: number;
    private readonly alongStep: number;
    private readonly lineStep: number;
    private readonly ridges: Uint8Array;

    constructor(gray: GrayImageInterface, isRows: boolean) {
        this.lineCount = isRows ? gray.height : gray.width;
        this.length = isRows ? gray.width : gray.height;
        this.alongStep = isRows ? 1 : gray.width;
        this.lineStep = isRows ? gray.width : 1;
        this.ridges = findRidges(gray, isRows);
    }

    measureProfile(span: Pick<CombInterface, 'pitch' | 'start'>): ProfileInterface {
        const first = Math.max(0, Math.floor(span.start));
        const last = Math.min(this.length, Math.ceil(span.start + GRID_SIZE * span.pitch));
        const profile = { lines: new Float32Array(this.lineCount), frame: new Float32Array(this.lineCount) };

        this.countRidges(profile, first, last);

        return profile;
    }

    private countRidges({ lines, frame }: ProfileInterface, first: number, last: number): void {
        const { lineCount, ridges, alongStep, lineStep } = this;
        const spanLength = Math.max(1, last - first);

        for (let line = 0; line < lineCount; line += 1) {
            const offset = line * lineStep;
            let ridgeSum = 0;
            let edgeSum = 0;

            for (let index = offset + first * alongStep; index < offset + last * alongStep; index += alongStep) {
                const kind = ridges[index]!;

                if (kind !== 0) {
                    edgeSum += 1;
                    ridgeSum += kind === RIDGE ? 1 : 0;
                }
            }

            lines[line] = ridgeSum / spanLength;
            frame[line] = edgeSum / spanLength;
        }
    }
}

export const findGridLattice = (gray: GrayImageInterface) => {
    const horizontal = new GridRidges(gray, true);
    const vertical = new GridRidges(gray, false);
    const shortestSide = Math.min(gray.width, gray.height);
    const wholeHeight = { start: 0, pitch: gray.height / GRID_SIZE };
    const lattices = findCombs(
        vertical.measureProfile(wholeHeight),
        (shortestSide * MINIMUM_SIDE_RATIO) / GRID_SIZE,
        (shortestSide * MAXIMUM_SIDE_RATIO) / GRID_SIZE
    ).flatMap(roughColumns => {
        const rowProfile = horizontal.measureProfile(roughColumns);

        return findCombs(rowProfile, roughColumns.pitch * (1 - PITCH_TOLERANCE), roughColumns.pitch * (1 + PITCH_TOLERANCE)).map(
            roughRows => {
                const rows = refineComb(rowProfile, roughRows);
                const columnProfile = vertical.measureProfile(rows);
                const columns = refineComb(columnProfile, roughColumns);
                const visibleRows = findOuterCells(rows).map(cell => measureLineVisibility(vertical.measureProfile(cell), columns));
                const visibleColumns = findOuterCells(columns).map(cell => measureLineVisibility(horizontal.measureProfile(cell), rows));
                const contrast = Math.min(measureContrast(rowProfile, rows), measureContrast(columnProfile, columns));
                const visibleSum = [...visibleRows, ...visibleColumns].reduce((total, ratio) => total + ratio, 0);

                return { columns, rows, visibleRows, visibleColumns, contrast, rank: contrast + VISIBLE_SIDE_BONUS * visibleSum };
            }
        );
    });
    const best = lattices.reduce<(typeof lattices)[number] | null>(
        (winner, lattice) => (winner === null || lattice.rank > winner.rank ? lattice : winner),
        null
    );

    if (best === null || best.contrast < MINIMUM_CONTRAST) {
        return null;
    }

    const { columns, rows } = best;
    const [left, right] = [columns.start + PIXEL_CENTER, columns.start + GRID_SIZE * columns.pitch + PIXEL_CENTER] as const;
    const [top, bottom] = [rows.start + PIXEL_CENTER, rows.start + GRID_SIZE * rows.pitch + PIXEL_CENTER] as const;
    const corners: PointInterface[] = [
        { x: left, y: top },
        { x: right, y: top },
        { x: right, y: bottom },
        { x: left, y: bottom }
    ];

    return {
        corners,
        isConfident: best.contrast >= CONFIDENT_CONTRAST,
        visibleRows: best.visibleRows.map(ratio => ratio >= MINIMUM_VISIBLE_RATIO),
        visibleColumns: best.visibleColumns.map(ratio => ratio >= MINIMUM_VISIBLE_RATIO)
    };
};
