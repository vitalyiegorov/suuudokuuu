import { GRID_VISION } from '../../@generic/constant/grid-vision.constant';
import { adaptiveThreshold } from '../../image/util/adaptive-threshold.util';
import { downscaleLuma } from '../../image/util/downscale-luma.util';
import { invertLevels } from '../../image/util/invert-levels.util';
import { keepThinInk } from '../../image/util/keep-thin-ink.util';

import { findCloserRegion } from './find-closer-region.util';
import { findGridCorners } from './find-grid-corners.util';
import { findGridLattice } from './find-grid-lattice.util';
import { fitGridCorners } from './fit-grid-corners.util';
import { hasDarkInk } from './has-dark-ink.util';
import { refineGridCorners } from './refine-grid-corners.util';
import { solveHomography } from './solve-homography.util';
import { warpBoard } from './warp-board.util';

import type { BinaryImageInterface } from '../../image/interface/binary-image.interface';
import type { GrayImageInterface } from '../../image/interface/gray-image.interface';
import type { RgbaImageInterface } from '../../image/interface/rgba-image.interface';
import type { PointInterface } from '../interface/point.interface';
import type { WarpedBoardInterface } from '../interface/warped-board.interface';

const {
    BLUE_LUMA_WEIGHT,
    CELL_SIZE,
    GREEN_LUMA_WEIGHT,
    GRID_SIZE,
    LINE_BAND,
    MAXIMUM_GRAY,
    PIXEL_CENTER,
    RED_LUMA_WEIGHT,
    RGBA_CHANNEL_COUNT,
    WARPED_GRID_SIZE
} = GRID_VISION;
const MAXIMUM_IMAGE_SIDE = 640;
const CELL_THRESHOLD_RADIUS = 12;
const CELL_THRESHOLD_SENSITIVITY = 0.15;
const MINIMUM_LINE_CONTRAST = 0.25;
const MINIMUM_FUSED_SCORE = 8;
const SQUARE_SIDE_TOLERANCE = 0.08;
const VISIBLE_INSET = 1;
const INNER_BOX_LINE_POSITIONS = [WARPED_GRID_SIZE / 3, (2 * WARPED_GRID_SIZE) / 3];
const WARPED_TARGET_CORNERS: readonly PointInterface[] = [
    { x: 0, y: 0 },
    { x: WARPED_GRID_SIZE, y: 0 },
    { x: WARPED_GRID_SIZE, y: WARPED_GRID_SIZE },
    { x: 0, y: WARPED_GRID_SIZE }
];

const toLuma = ({ width, height, data: source }: RgbaImageInterface): GrayImageInterface => {
    const data = new Float32Array(width * height);
    const channelCount = RGBA_CHANNEL_COUNT;
    const red = RED_LUMA_WEIGHT;
    const green = GREEN_LUMA_WEIGHT;
    const blue = BLUE_LUMA_WEIGHT;
    const { length } = data;

    for (let index = 0, offset = 0; index < length; index += 1, offset += channelCount) {
        data[index] = red * (source[offset] ?? 0) + green * (source[offset + 1] ?? 0) + blue * (source[offset + 2] ?? 0);
    }

    return { width, height, data };
};

const measureDownscale = (image: GrayImageInterface): number => Math.max(1, Math.max(image.width, image.height) / MAXIMUM_IMAGE_SIDE);

const invertGray = (image: GrayImageInterface): GrayImageInterface => ({ ...image, data: invertLevels(image.data) });

const projectPoint = (homography: Float64Array, x: number, y: number): PointInterface => {
    const [h00 = 0, h01 = 0, h02 = 0, h10 = 0, h11 = 0, h12 = 0, h20 = 0, h21 = 0, h22 = 0] = homography;
    const depth = h20 * x + h21 * y + h22;

    return { x: (h00 * x + h01 * y + h02) / depth, y: (h10 * x + h11 * y + h12) / depth };
};

const projectWarpedPixel = (homography: Float64Array, index: number): PointInterface =>
    projectPoint(homography, (index % WARPED_GRID_SIZE) + PIXEL_CENTER, Math.floor(index / WARPED_GRID_SIZE) + PIXEL_CENTER);

const measureLineCoverage = (mask: BinaryImageInterface, linePosition: number, isVertical: boolean): number => {
    const { data } = mask;
    const size = WARPED_GRID_SIZE;
    const alongStep = isVertical ? size : 1;
    const acrossStep = isVertical ? 1 : size;
    const first = (linePosition - LINE_BAND) * acrossStep;
    const end = first + (2 * LINE_BAND + 1) * acrossStep;
    let coveredCount = 0;

    for (let along = 0; along < size; along += 1) {
        const offset = along * alongStep;

        for (let index = offset + first; index < offset + end; index += acrossStep) {
            if (data[index] === 1) {
                coveredCount += 1;
                break;
            }
        }
    }

    return coveredCount / size;
};

const measureLineContrast = (mask: BinaryImageInterface, linePosition: number, isVertical: boolean): number => {
    const clampedPosition = Math.min(Math.max(linePosition, LINE_BAND), WARPED_GRID_SIZE - 1 - LINE_BAND);
    const cellCenter = clampedPosition + (clampedPosition < WARPED_GRID_SIZE / 2 ? CELL_SIZE / 2 : -CELL_SIZE / 2);

    return measureLineCoverage(mask, clampedPosition, isVertical) - measureLineCoverage(mask, cellCenter, isVertical);
};

const scoreBoard = (mask: BinaryImageInterface): number => {
    const hasBoxLines = INNER_BOX_LINE_POSITIONS.every(
        position =>
            measureLineContrast(mask, position, true) >= MINIMUM_LINE_CONTRAST &&
            measureLineContrast(mask, position, false) >= MINIMUM_LINE_CONTRAST
    );
    const linePositions = Array.from({ length: GRID_SIZE + 1 }, (_, line) => line * CELL_SIZE);

    return hasBoxLines
        ? linePositions.reduce(
              (total, position) => total + measureLineContrast(mask, position, true) + measureLineContrast(mask, position, false),
              0
          )
        : -Infinity;
};

const readBoard = (luma: GrayImageInterface, corners: readonly PointInterface[], knownIsDarkInk: boolean | null = null) => {
    const homography = solveHomography(WARPED_TARGET_CORNERS, corners);

    if (homography === null) {
        return null;
    }

    const board = warpBoard(luma, homography);
    const isDarkInk = knownIsDarkInk ?? hasDarkInk(board);
    const gray = isDarkInk ? board : invertGray(board);

    return { corners, homography, isDarkInk, gray, mask: adaptiveThreshold(gray, CELL_THRESHOLD_RADIUS, CELL_THRESHOLD_SENSITIVITY) };
};

const refitBoard = <Board extends WarpedBoardInterface>(
    luma: GrayImageInterface,
    board: Board | null,
    fitCorners: (mask: BinaryImageInterface) => PointInterface[] | null
) => {
    const corners = board === null ? null : fitCorners(keepThinInk(board.mask, LINE_BAND));

    return board === null || corners === null
        ? board
        : (readBoard(
              luma,
              corners.map(corner => projectPoint(board.homography, corner.x, corner.y)),
              board.isDarkInk
          ) ?? board);
};

const readFusedBoard = (luma: GrayImageInterface, corners: readonly PointInterface[]) => {
    const board = refitBoard(luma, refitBoard(luma, readBoard(luma, corners), fitGridCorners), fitGridCorners);
    const left = Math.min(...corners.map(corner => corner.x)) + VISIBLE_INSET;
    const right = Math.max(...corners.map(corner => corner.x)) - VISIBLE_INSET;
    const top = Math.min(...corners.map(corner => corner.y)) + VISIBLE_INSET;
    const bottom = Math.max(...corners.map(corner => corner.y)) - VISIBLE_INSET;

    return board === null
        ? null
        : {
              ...board,
              mask: {
                  ...board.mask,
                  data: board.mask.data.map((value, index) => {
                      const { x, y } = projectWarpedPixel(board.homography, index);

                      return x < left || x > right || y < top || y > bottom ? 0 : value;
                  })
              }
          };
};

const readLatticeBoard = (luma: GrayImageInterface, gray: GrayImageInterface) => {
    const lattice = findGridLattice(gray);
    const scale = measureDownscale(luma);
    const board =
        lattice === null
            ? null
            : refitBoard(
                  luma,
                  readBoard(
                      luma,
                      lattice.corners.map(corner => ({ x: corner.x * scale, y: corner.y * scale }))
                  ),
                  refineGridCorners
              );
    const isHidden = (index: number): boolean => {
        const row = Math.floor(index / WARPED_GRID_SIZE / CELL_SIZE);
        const column = Math.floor((index % WARPED_GRID_SIZE) / CELL_SIZE);

        return (
            (row === 0 && lattice?.visibleRows[0] === false) ||
            (row === GRID_SIZE - 1 && lattice?.visibleRows[1] === false) ||
            (column === 0 && lattice?.visibleColumns[0] === false) ||
            (column === GRID_SIZE - 1 && lattice?.visibleColumns[1] === false)
        );
    };

    return board === null || lattice === null
        ? null
        : {
              ...board,
              isConfident: lattice.isConfident,
              gray: { ...board.gray, data: board.gray.data.map((value, index) => (isHidden(index) ? MAXIMUM_GRAY : value)) },
              mask: { ...board.mask, data: board.mask.data.map((value, index) => (isHidden(index) ? 0 : value)) }
          };
};

const findBestBoardMask = (luma: GrayImageInterface, gray: GrayImageInterface, isInvertedSearch: boolean, isFusedSearch: boolean) =>
    findGridCorners(isInvertedSearch ? invertGray(gray) : gray, isFusedSearch)
        .filter(
            (corners, index, candidates) =>
                candidates.findIndex(other =>
                    other.every((corner, order) => corner.x === corners[order]?.x && corner.y === corners[order].y)
                ) === index
        )
        .map(corners => corners.map(corner => ({ x: corner.x * measureDownscale(luma), y: corner.y * measureDownscale(luma) })))
        .map(corners => (isFusedSearch ? readFusedBoard(luma, corners) : readBoard(luma, corners)))
        .filter(board => board !== null)
        .map(board => ({ ...board, score: scoreBoard(board.mask) }))
        .filter(board => board.score > -Infinity)
        .reduce<(WarpedBoardInterface & { readonly score: number }) | null>(
            (best, board) => (best === null || board.score > best.score ? board : best),
            null
        );

const isSquareBoard = (corners: readonly PointInterface[]): boolean => {
    const sides = corners.map((corner, index) => {
        const next = corners[(index + 1) % corners.length] ?? corner;

        return Math.hypot(next.x - corner.x, next.y - corner.y);
    });

    return Math.max(...sides) <= Math.min(...sides) * (1 + SQUARE_SIDE_TOLERANCE);
};

const isSameBoard = (corners: readonly PointInterface[], others: readonly PointInterface[]): boolean => {
    const [first = { x: 0, y: 0 }, second = first] = corners;
    const cellSide = Math.hypot(second.x - first.x, second.y - first.y) / GRID_SIZE;

    return corners.every((corner, index) => {
        const other = others[index] ?? corner;

        return Math.hypot(corner.x - other.x, corner.y - other.y) <= cellSide / 2;
    });
};

export const findGridBoard = (image: RgbaImageInterface, sourceScale: number) => {
    if (image.width <= 0 || image.height <= 0 || image.data.length < image.width * image.height * RGBA_CHANNEL_COUNT) {
        return null;
    }

    const luma = toLuma(image);
    const gray = downscaleLuma(luma, measureDownscale(luma));
    const plainBoard = findBestBoardMask(luma, gray, false, false) ?? findBestBoardMask(luma, gray, true, false);
    const latticeBoard = plainBoard === null ? readLatticeBoard(luma, gray) : null;
    const fusedBoard =
        plainBoard === null && (latticeBoard === null || !latticeBoard.isConfident)
            ? (findBestBoardMask(luma, gray, false, true) ?? findBestBoardMask(luma, gray, true, true))
            : null;
    const isFusedTrusted =
        fusedBoard !== null &&
        (fusedBoard.score >= MINIMUM_FUSED_SCORE || isSquareBoard(fusedBoard.corners)) &&
        (latticeBoard === null || !isSameBoard(fusedBoard.corners, latticeBoard.corners));
    const board = plainBoard ?? (isFusedTrusted ? fusedBoard : null) ?? latticeBoard ?? fusedBoard;
    const closerRegion = board === null ? null : findCloserRegion(board.corners, image, sourceScale);

    if (board === null || closerRegion !== null) {
        return closerRegion === null ? null : { closerRegion, board: null };
    }

    return { closerRegion, board: refitBoard(luma, plainBoard, refineGridCorners) ?? board };
};
