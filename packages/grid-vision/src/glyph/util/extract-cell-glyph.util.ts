import { GRID_VISION } from '../../@generic/constant/grid-vision.constant';
import { dilateMask } from '../../image/util/dilate-mask.util';
import { invertLevels } from '../../image/util/invert-levels.util';
import { GLYPH_SIZE } from '../constant/glyph-size.constant';

import { stripCrossingStrokes } from './strip-crossing-strokes.util';

import type { WarpedBoardInterface } from '../../board/interface/warped-board.interface';
import type { BinaryImageInterface } from '../../image/interface/binary-image.interface';
import type { ConnectedComponentInterface } from '../../image/interface/connected-component.interface';
import type { GrayImageInterface } from '../../image/interface/gray-image.interface';

const { CELL_SIZE, PIXEL_CENTER } = GRID_VISION;
const CELL_MARGIN = 2;
const CROP_SIZE = CELL_SIZE - 2 * CELL_MARGIN;
const LINE_ZONE = 10;
const LINE_INK_RATIO = 0.5;
const CENTRAL_RADIUS_RATIO = 0.3;
const MINIMUM_PIECE_AREA = 4;
const MINIMUM_INK_AREA = 30;
const MINIMUM_GLYPH_HEIGHT_RATIO = 0.3;
const STROKE_GAP = 3;
const GLYPH_BOX_SIZE = 20;
const SUPERSAMPLE_COUNT = 3;
const INK_LEVEL_QUANTILE = 0.1;
const GLYPH_REACH = 2;
const LIGHT_INK_CONTRAST = 60;
const LIGHT_INK_AREA_RATIO = 2;
const EDGE_OFFSETS = Array.from({ length: CROP_SIZE }, (_, offset) => offset).filter(
    offset => offset < LINE_ZONE || offset >= CROP_SIZE - LINE_ZONE
);

const cropCell = (mask: BinaryImageInterface, row: number, column: number): BinaryImageInterface => {
    const data = new Uint8Array(CROP_SIZE * CROP_SIZE);
    const originOffset = (row * CELL_SIZE + CELL_MARGIN) * mask.width + column * CELL_SIZE + CELL_MARGIN;

    for (let y = 0; y < CROP_SIZE; y += 1) {
        const start = originOffset + y * mask.width;

        data.set(mask.data.subarray(start, start + CROP_SIZE), y * CROP_SIZE);
    }

    return { width: CROP_SIZE, height: CROP_SIZE, data };
};

const readCellLevels = (gray: GrayImageInterface, row: number, column: number): Float32Array => {
    const levels = new Float32Array(CROP_SIZE * CROP_SIZE);
    const originOffset = (row * CELL_SIZE + CELL_MARGIN) * gray.width + column * CELL_SIZE + CELL_MARGIN;

    for (let y = 0; y < CROP_SIZE; y += 1) {
        const start = originOffset + y * gray.width;

        levels.set(gray.data.subarray(start, start + CROP_SIZE), y * CROP_SIZE);
    }

    return levels;
};

const cropLightInk = (levels: Float32Array): BinaryImageInterface | null => {
    const contrast = LIGHT_INK_CONTRAST;
    const { length } = levels;
    const middle = Math.floor(length / 2);
    let brightest = 0;

    for (let pixel = 0; pixel < length; pixel += 1) {
        brightest = (levels[pixel] ?? 0) > brightest ? (levels[pixel] ?? 0) : brightest;
    }

    let paperCount = 0;

    for (let pixel = 0; pixel < length; pixel += 1) {
        paperCount += (levels[pixel] ?? 0) + contrast <= brightest ? 0 : 1;

        if (paperCount >= length - middle) {
            return null;
        }
    }

    const threshold = (levels.slice().sort()[middle] ?? 0) + contrast;
    const data = new Uint8Array(length);
    let inkArea = 0;

    for (let pixel = 0; pixel < length; pixel += 1) {
        if ((levels[pixel] ?? 0) >= threshold) {
            data[pixel] = 1;
            inkArea += 1;
        }
    }

    return inkArea < MINIMUM_INK_AREA ? null : { width: CROP_SIZE, height: CROP_SIZE, data };
};

const eraseGridLines = ({ width, height, data: source }: BinaryImageInterface): BinaryImageInterface => {
    const data = source.slice();
    const size = CROP_SIZE;
    const minimumLineInk = LINE_INK_RATIO * size;

    for (const offset of EDGE_OFFSETS) {
        let rowInk = 0;
        let columnInk = 0;

        for (let along = 0; along < size; along += 1) {
            rowInk += source[offset * size + along] ?? 0;
            columnInk += source[along * size + offset] ?? 0;
        }

        if (rowInk >= minimumLineInk) {
            data.fill(0, offset * size, offset * size + size);
        }

        if (columnInk >= minimumLineInk) {
            for (let index = offset; index < size * size; index += size) {
                data[index] = 0;
            }
        }
    }

    return { width, height, data };
};

const isCentralPiece = (component: ConnectedComponentInterface): boolean =>
    component.area >= MINIMUM_PIECE_AREA &&
    Math.abs((component.minX + component.maxX) / 2 - CROP_SIZE / 2) <= CENTRAL_RADIUS_RATIO * CROP_SIZE &&
    Math.abs((component.minY + component.maxY) / 2 - CROP_SIZE / 2) <= CENTRAL_RADIUS_RATIO * CROP_SIZE;

const mergePieces = (pieces: readonly ConnectedComponentInterface[]): ConnectedComponentInterface => ({
    label: 0,
    area: pieces.reduce((total, piece) => total + piece.area, 0),
    minX: Math.min(...pieces.map(piece => piece.minX)),
    maxX: Math.max(...pieces.map(piece => piece.maxX)),
    minY: Math.min(...pieces.map(piece => piece.minY)),
    maxY: Math.max(...pieces.map(piece => piece.maxY))
});

const measureStrokeHeight = (pieces: readonly ConnectedComponentInterface[]): number => {
    const ordered = [...pieces].sort((first, second) => first.minY - second.minY);
    const strokes = ordered.map((seed, index) =>
        ordered
            .slice(index + 1)
            .reduce(
                (stroke, piece) =>
                    piece.minY - stroke.maxY <= STROKE_GAP &&
                    piece.minX - stroke.maxX <= STROKE_GAP &&
                    stroke.minX - piece.maxX <= STROKE_GAP
                        ? mergePieces([stroke, piece])
                        : stroke,
                seed
            )
    );

    return Math.max(...strokes.map(stroke => stroke.maxY - stroke.minY + 1));
};

const collectInkLevels = (levels: Float32Array, labels: Int32Array, isGlyphLabel: Uint8Array) => {
    const { length } = labels;
    const glyphMask = new Uint8Array(length);
    let glyphArea = 0;

    for (let pixel = 0; pixel < length; pixel += 1) {
        if (isGlyphLabel[labels[pixel] ?? 0] === 1) {
            glyphMask[pixel] = 1;
            glyphArea += 1;
        }
    }

    const inkLevels = new Float32Array(glyphArea);
    let inkCount = 0;

    for (let pixel = 0; pixel < length; pixel += 1) {
        if (glyphMask[pixel] === 1) {
            inkLevels[inkCount] = levels[pixel] ?? 0;
            inkCount += 1;
        }
    }

    return { glyphMask, inkLevels };
};

const measureDarkness = (levels: Float32Array, labels: Int32Array, isGlyphLabel: Uint8Array): Float32Array => {
    const { glyphMask, inkLevels } = collectInkLevels(levels, labels, isGlyphLabel);
    const { length } = levels;
    const paper = levels.slice().sort()[Math.floor(length / 2)] ?? 0;
    const contrast = Math.max(1, paper - (inkLevels.sort()[Math.floor(INK_LEVEL_QUANTILE * inkLevels.length)] ?? 0));
    const reach = dilateMask({ width: CROP_SIZE, height: CROP_SIZE, data: glyphMask }, GLYPH_REACH).data;
    const darkness = new Float32Array(length);

    for (let pixel = 0; pixel < length; pixel += 1) {
        if (reach[pixel] === 1 && (levels[pixel] ?? 0) < paper) {
            darkness[pixel] = Math.min(1, (paper - (levels[pixel] ?? 0)) / contrast);
        }
    }

    return darkness;
};

const locateSamples = (center: number, scale: number): Int32Array => {
    const samples = new Int32Array(GLYPH_SIZE * SUPERSAMPLE_COUNT);

    for (let index = 0; index < GLYPH_SIZE * SUPERSAMPLE_COUNT; index += 1) {
        const sample = index % SUPERSAMPLE_COUNT;
        const origin = center + ((index - sample) / SUPERSAMPLE_COUNT - GLYPH_SIZE / 2) / scale;
        const source = Math.floor(origin + (sample + PIXEL_CENTER) / SUPERSAMPLE_COUNT / scale);

        samples[index] = source >= 0 && source < CROP_SIZE ? source : -1;
    }

    return samples;
};

const sampleGlyphPixel = (darkness: Float32Array, sourceXs: Int32Array, sourceYs: Int32Array, glyphIndex: number): number => {
    const sampleCount = SUPERSAMPLE_COUNT;
    const size = CROP_SIZE;
    const column = glyphIndex % GLYPH_SIZE;
    const firstX = column * sampleCount;
    const firstY = ((glyphIndex - column) / GLYPH_SIZE) * sampleCount;
    let inkSum = 0;

    for (let sampleY = firstY; sampleY < firstY + sampleCount; sampleY += 1) {
        const sourceY = sourceYs[sampleY] ?? -1;

        if (sourceY >= 0) {
            for (let sampleX = firstX; sampleX < firstX + sampleCount; sampleX += 1) {
                const sourceX = sourceXs[sampleX] ?? -1;

                if (sourceX >= 0) {
                    inkSum += darkness[sourceY * size + sourceX] ?? 0;
                }
            }
        }
    }

    return inkSum / (sampleCount * sampleCount);
};

const sampleGlyph = (darkness: Float32Array, bounds: ConnectedComponentInterface): Float32Array => {
    const scale = GLYPH_BOX_SIZE / (Math.max(bounds.maxX - bounds.minX, bounds.maxY - bounds.minY) + 1);
    const sourceXs = locateSamples((bounds.minX + bounds.maxX + 1) / 2, scale);
    const sourceYs = locateSamples((bounds.minY + bounds.maxY + 1) / 2, scale);
    const glyph = new Float32Array(GLYPH_SIZE * GLYPH_SIZE);

    for (let glyphIndex = 0; glyphIndex < GLYPH_SIZE * GLYPH_SIZE; glyphIndex += 1) {
        glyph[glyphIndex] = sampleGlyphPixel(darkness, sourceXs, sourceYs, glyphIndex);
    }

    return glyph;
};

const findGlyphPieces = (crop: BinaryImageInterface) => {
    const { labels, components } = stripCrossingStrokes(eraseGridLines(crop));
    const pieces = components.filter(isCentralPiece);
    const bounds = pieces.length > 0 ? mergePieces(pieces) : null;
    const isGlyphLabel = new Uint8Array(components.length + 1);

    for (const piece of pieces) {
        isGlyphLabel[piece.label] = 1;
    }

    return bounds === null || bounds.area < MINIMUM_INK_AREA || bounds.maxY - bounds.minY + 1 < MINIMUM_GLYPH_HEIGHT_RATIO * CELL_SIZE
        ? null
        : { labels, pieces, bounds, isGlyphLabel };
};

export const extractCellGlyph = (
    board: Pick<WarpedBoardInterface, 'gray' | 'mask'>,
    row: number,
    column: number,
    visitInk: ((x: number, y: number) => void) | null = null
) => {
    const levels = readCellLevels(board.gray, row, column);
    const darkInk = findGlyphPieces(cropCell(board.mask, row, column));
    const lightCrop = cropLightInk(levels);
    const lightInk = lightCrop === null ? null : findGlyphPieces(lightCrop);
    const isLightInk = lightInk !== null && (darkInk === null || lightInk.bounds.area > LIGHT_INK_AREA_RATIO * darkInk.bounds.area);
    const found = isLightInk ? lightInk : darkInk;

    if (found === null) {
        return null;
    }

    const { labels, pieces, bounds, isGlyphLabel } = found;

    if (visitInk !== null) {
        for (let pixel = 0; pixel < CROP_SIZE * CROP_SIZE; pixel += 1) {
            if (isGlyphLabel[labels[pixel] ?? 0] === 1) {
                visitInk(
                    column * CELL_SIZE + CELL_MARGIN + (pixel % CROP_SIZE),
                    row * CELL_SIZE + CELL_MARGIN + Math.floor(pixel / CROP_SIZE)
                );
            }
        }
    }

    const darkness = measureDarkness(isLightInk ? invertLevels(levels) : levels, labels, isGlyphLabel);

    return {
        glyph: sampleGlyph(darkness, bounds),
        strokeHeight: measureStrokeHeight(pieces),
        isLightInk
    };
};
