import { GRID_VISION } from '../../@generic/constant/grid-vision.constant.ts';

import { extractCellGlyph } from './extract-cell-glyph.util.ts';

import type { WarpedBoardInterface } from '../../board/interface/warped-board.interface.ts';
import type { RgbaImageInterface } from '../../image/interface/rgba-image.interface.ts';

const {
    BLUE_LUMA_WEIGHT,
    CELL_SIZE,
    GREEN_LUMA_WEIGHT,
    GRID_SIZE,
    MAXIMUM_GRAY,
    PIXEL_CENTER,
    RED_LUMA_WEIGHT,
    RGBA_CHANNEL_COUNT,
    WARPED_GRID_SIZE
} = GRID_VISION;
const CORE_INK_RATIO = 0.5;
const BACKGROUND_INSET = 10;

const readChroma = (data: Uint8ClampedArray, offset: number): number => {
    const red = data[offset]!;
    const green = data[offset + 1]!;
    const blue = data[offset + 2]!;
    let highest = red > green ? red : green;
    let lowest = red < green ? red : green;

    highest = blue > highest ? blue : highest;
    lowest = blue < lowest ? blue : lowest;

    return highest - lowest;
};

const findChroma = (pixelCountByChroma: Uint16Array, rank: number): number => {
    let countedPixelCount = 0;

    for (let chroma = 0; chroma <= MAXIMUM_GRAY; chroma += 1) {
        countedPixelCount += pixelCountByChroma[chroma] ?? 0;

        if (countedPixelCount > rank) {
            return chroma;
        }
    }

    return MAXIMUM_GRAY;
};

const readInkColor = (lumas: readonly number[], chromas: Uint8Array, isDarkInk: boolean) => {
    const sorted = Float64Array.from(lumas);

    sorted.sort();

    const { length } = sorted;
    const coreCount = Math.ceil(CORE_INK_RATIO * length);
    const threshold = sorted[isDarkInk ? coreCount - 1 : length - coreCount] ?? 0;
    const pixelCountByChroma = new Uint16Array(MAXIMUM_GRAY + 1);
    let lumaSum = 0;
    let tieCount = coreCount;

    for (let rank = 0; rank < coreCount; rank += 1) {
        const luma = sorted[isDarkInk ? rank : length - 1 - rank]!;

        lumaSum += luma;
        tieCount -= luma === threshold ? 0 : 1;
    }

    for (let pixel = 0; pixel < lumas.length; pixel += 1) {
        const luma = lumas[pixel]!;
        const isBeyond = isDarkInk ? luma < threshold : luma > threshold;
        const isTie = luma === threshold && tieCount > 0;

        if (isBeyond || isTie) {
            const chroma = chromas[pixel]!;

            pixelCountByChroma[chroma] = pixelCountByChroma[chroma]! + 1;
            tieCount -= isTie ? 1 : 0;
        }
    }

    return { luma: lumaSum / coreCount, chroma: findChroma(pixelCountByChroma, Math.floor(coreCount / 2)) };
};

class BoardInkReader {
    constructor(
        private readonly image: RgbaImageInterface,
        private readonly board: WarpedBoardInterface
    ) {}

    read(cell: number) {
        const { image, board } = this;
        const offsets: number[] = [];
        const extracted = extractCellGlyph(board, cell, (x, y) => {
            offsets.push(this.locateSourcePixel(x, y));
        });

        if (extracted === null) {
            return null;
        }

        const { data } = image;
        const lumas = offsets.map(
            offset => RED_LUMA_WEIGHT * data[offset]! + GREEN_LUMA_WEIGHT * data[offset + 1]! + BLUE_LUMA_WEIGHT * data[offset + 2]!
        );
        const chromas = Uint8Array.from(offsets, offset => readChroma(data, offset));
        const isDarkInk = board.isDarkInk !== extracted.isLightInk;

        return {
            ...extracted,
            isDarkInk,
            ...readInkColor(lumas, chromas, isDarkInk),
            backgroundChroma: this.measureBackgroundChroma(cell)
        };
    }

    private measureBackgroundChroma(cell: number): number {
        const { image, board } = this;
        const originX = (cell % GRID_SIZE) * CELL_SIZE + BACKGROUND_INSET;
        const originY = Math.floor(cell / GRID_SIZE) * CELL_SIZE + BACKGROUND_INSET;
        const side = CELL_SIZE - 2 * BACKGROUND_INSET;
        const size = WARPED_GRID_SIZE;
        const { data } = board.mask;
        const pixelCountByChroma = new Uint16Array(MAXIMUM_GRAY + 1);
        let pixelCount = 0;

        for (let y = originY; y < originY + side; y += 1) {
            for (let x = originX; x < originX + side; x += 1) {
                if (data[y * size + x] === 0) {
                    const chroma = readChroma(image.data, this.locateSourcePixel(x, y));

                    pixelCountByChroma[chroma] = pixelCountByChroma[chroma]! + 1;
                    pixelCount += 1;
                }
            }
        }

        return pixelCount === 0 ? 0 : findChroma(pixelCountByChroma, pixelCount / 2);
    }

    private locateSourcePixel(x: number, y: number): number {
        const { image } = this;
        const { homography } = this.board;
        const warpedX = x + PIXEL_CENTER;
        const warpedY = y + PIXEL_CENTER;
        const depth = homography[6]! * warpedX + homography[7]! * warpedY + homography[8]!;
        const sourceX = (homography[0]! * warpedX + homography[1]! * warpedY + homography[2]!) / depth;
        const sourceY = (homography[3]! * warpedX + homography[4]! * warpedY + homography[5]!) / depth;
        const lastColumn = image.width - 1;
        const lastRow = image.height - 1;
        let column = 0;
        let row = 0;

        if (sourceX >= lastColumn) {
            column = lastColumn;
        } else if (sourceX > 0) {
            column = sourceX - (sourceX % 1);
        }

        if (sourceY >= lastRow) {
            row = lastRow;
        } else if (sourceY > 0) {
            row = sourceY - (sourceY % 1);
        }

        return (row * image.width + column) * RGBA_CHANNEL_COUNT;
    }
}

export const readBoardInk = (image: RgbaImageInterface, board: WarpedBoardInterface) => {
    const reader = new BoardInkReader(image, board);

    return Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, cell) => reader.read(cell));
};
