import { createCanvas } from '@napi-rs/canvas';
import jpeg from 'jpeg-js';

import { GRID_VISION } from '../../src/@generic/constant/grid-vision.constant.ts';
import { findGridBoard } from '../../src/board/util/find-grid-board.util.ts';
import { readGridGlyphs } from '../../src/glyph/util/read-grid-glyphs.util.ts';

import { WHOLE_IMAGE_REGION, drawCanvasRegion, readCanvasImage } from './read-canvas-region.ts';
import { createPhoneScreenshotRenderer } from './render-phone-screenshot.ts';
import { createFlatGridRenderer, photographCanvas } from './render-synthetic-photo.ts';
import { SeededRandom } from './seeded-random.ts';

import type { RgbaImageInterface } from '../../src/image/interface/rgba-image.interface.ts';

const { GRID_SIZE } = GRID_VISION;
export const TRAINING = { seed: 606, photoCount: 1500, flatCount: 700, screenshotCount: 240 };
export const HELD_OUT = { seed: 1606, photoCount: 300, flatCount: 150, screenshotCount: 80 };
const MAXIMUM_MISPLACED_CELL_COUNT = 2;
const PHOTO_CLUE_PROBABILITY = 0.45;
const PHOTO_JPEG_QUALITY = { minimum: 40, maximum: 90 };
const FLAT = { scale: { minimum: 0.7, maximum: 1.6 }, smoothChance: 0.8, jpegQuality: { minimum: 55, maximum: 100 } };
const SCREENSHOT = { digitProbability: 0.75, entryProbability: 0.55, smoothChance: 0.6, jpegQuality: { minimum: 70, maximum: 100 } };

export interface GlyphSetInterface {
    readonly glyphs: Float32Array[];
    readonly labels: number[];
}

export const collectGlyphs = (set: typeof TRAINING, families: readonly string[]): GlyphSetInterface => {
    const random = new SeededRandom(set.seed);
    const renderFlatGrid = createFlatGridRenderer(random);
    const renderPhoneScreenshot = createPhoneScreenshotRenderer(random);
    const glyphs: Float32Array[] = [];
    const labels: number[] = [];
    let droppedCount = 0;
    const collect = (image: RgbaImageInterface, puzzle: string): void => {
        const board = findGridBoard(image, 1)?.board ?? null;
        const cells = board === null ? [] : readGridGlyphs(image, board);
        const misplacedCellCount =
            board === null ? GRID_SIZE * GRID_SIZE : cells.filter((glyph, cell) => (glyph === null) !== (puzzle[cell] === '.')).length;

        droppedCount += misplacedCellCount > MAXIMUM_MISPLACED_CELL_COUNT ? 1 : 0;
        cells.forEach((glyph, cell) => {
            if (misplacedCellCount <= MAXIMUM_MISPLACED_CELL_COUNT && glyph !== null && puzzle[cell] !== '.') {
                glyphs.push(glyph.glyph);
                labels.push(Number(puzzle[cell]) - 1);
            }
        });
    };

    for (let photo = 0; photo < set.photoCount; photo += 1) {
        const puzzle = random.puzzle(PHOTO_CLUE_PROBABILITY);
        const encoded = photographCanvas(random, renderFlatGrid(puzzle, random.pick(families))).encodeSync(
            'jpeg',
            random.integer(PHOTO_JPEG_QUALITY)
        );
        const decoded = jpeg.decode(encoded, { useTArray: true });

        collect({ width: decoded.width, height: decoded.height, data: new Uint8ClampedArray(decoded.data.buffer) }, puzzle);
    }

    for (let flat = 0; flat < set.flatCount; flat += 1) {
        const puzzle = random.puzzle(PHOTO_CLUE_PROBABILITY);
        const grid = renderFlatGrid(puzzle, random.pick(families));
        const scale = random.between(FLAT.scale);
        const canvas = createCanvas(Math.round(grid.width * scale), Math.round(grid.height * scale));
        const context = canvas.getContext('2d');

        context.imageSmoothingEnabled = random.chance(FLAT.smoothChance);
        context.imageSmoothingQuality = 'high';
        context.drawImage(grid, 0, 0, canvas.width, canvas.height);
        collect(readCanvasImage(drawCanvasRegion(canvas, WHOLE_IMAGE_REGION, true), random.integer(FLAT.jpegQuality)), puzzle);
    }

    for (let screenshot = 0; screenshot < set.screenshotCount; screenshot += 1) {
        const digits = random.puzzle(SCREENSHOT.digitProbability);
        const entryMask = Array.from(digits, (digit, cell) =>
            digit !== '.' && (cell === digits.search(/\d/u) || random.chance(SCREENSHOT.entryProbability)) ? 'h' : '.'
        ).join('');
        const source = renderPhoneScreenshot(digits, entryMask, random.pick(families));
        const isSmooth = random.chance(SCREENSHOT.smoothChance);
        const quality = random.integer(SCREENSHOT.jpegQuality);
        const overview = readCanvasImage(drawCanvasRegion(source, WHOLE_IMAGE_REGION, isSmooth), quality);
        const closerRegion =
            findGridBoard(overview, Math.max(source.width, source.height) / Math.max(overview.width, overview.height))?.closerRegion ??
            null;

        collect(overview, digits);
        if (closerRegion !== null) {
            collect(readCanvasImage(drawCanvasRegion(source, closerRegion, isSmooth), quality), digits);
        }
    }

    console.log(`Collected ${glyphs.length} glyphs, ${droppedCount} reads missed or misaligned`);

    return { glyphs, labels };
};
