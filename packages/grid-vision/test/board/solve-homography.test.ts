import { describe, expect, it } from 'bun:test';

import { solveHomography } from '../../src/board/util/solve-homography.util.ts';

import type { PointInterface } from '../../src/board/interface/point.interface.ts';

const PRECISION_DIGITS = 6;
const SQUARE: readonly PointInterface[] = [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 10, y: 10 },
    { x: 0, y: 10 }
];
const TILTED_QUAD: readonly PointInterface[] = [
    { x: 3, y: 2 },
    { x: 40, y: 7 },
    { x: 35, y: 45 },
    { x: 1, y: 30 }
];

const project = (homography: Float64Array, point: PointInterface): PointInterface => {
    const [
        h00 = Number.NaN,
        h01 = Number.NaN,
        h02 = Number.NaN,
        h10 = Number.NaN,
        h11 = Number.NaN,
        h12 = Number.NaN,
        h20 = Number.NaN,
        h21 = Number.NaN,
        h22 = Number.NaN
    ] = homography;
    const depth = h20 * point.x + h21 * point.y + h22;

    return { x: (h00 * point.x + h01 * point.y + h02) / depth, y: (h10 * point.x + h11 * point.y + h12) / depth };
};

describe('solveHomography', () => {
    it('should map every source corner onto its target corner', () => {
        const homography = solveHomography(SQUARE, TILTED_QUAD);

        expect(homography).not.toBeNull();
        SQUARE.forEach((corner, index) => {
            const projected = project(homography ?? new Float64Array(), corner);

            expect(projected.x).toBeCloseTo(TILTED_QUAD[index]?.x ?? Number.NaN, PRECISION_DIGITS);
            expect(projected.y).toBeCloseTo(TILTED_QUAD[index]?.y ?? Number.NaN, PRECISION_DIGITS);
        });
    });

    it('should return null for collapsed corners', () => {
        expect(
            solveHomography(
                SQUARE,
                SQUARE.map(() => ({ x: 1, y: 1 }))
            )
        ).toBeNull();
    });
});
