import { GRID_VISION } from "../../@generic/constant/grid-vision.constant.ts";
import { adaptiveThreshold } from "../../image/util/adaptive-threshold.util.ts";
import { downscaleLuma } from "../../image/util/downscale-luma.util.ts";
import { invertLevels } from "../../image/util/invert-levels.util.ts";
import { keepThinInk } from "../../image/util/keep-thin-ink.util.ts";

import { findCloserRegion } from "./find-closer-region.util.ts";
import { findGridCorners } from "./find-grid-corners.util.ts";
import { findGridLattice } from "./find-grid-lattice.util.ts";
import { fitGridCorners } from "./fit-grid-corners.util.ts";
import { hasDarkInk } from "./has-dark-ink.util.ts";
import { hasNineCells } from "./has-nine-cells.util.ts";
import { refineGridCorners } from "./refine-grid-corners.util.ts";
import { scoreBoard } from "./score-board.util.ts";
import { solveHomography } from "./solve-homography.util.ts";
import { straightenBoard } from "./straighten-board.util.ts";
import { warpBoard } from "./warp-board.util.ts";

import type { BinaryImageInterface } from "../../image/interface/binary-image.interface.ts";
import type { GrayImageInterface } from "../../image/interface/gray-image.interface.ts";
import type { RgbaImageInterface } from "../../image/interface/rgba-image.interface.ts";
import type { PointInterface } from "../interface/point.interface.ts";
import type { WarpedBoardInterface } from "../interface/warped-board.interface.ts";

const {
  BLUE_LUMA_WEIGHT,
  CELL_SIZE,
  CELL_THRESHOLD_RADIUS,
  CELL_THRESHOLD_SENSITIVITY,
  GREEN_LUMA_WEIGHT,
  GRID_SIZE,
  LINE_BAND,
  MAXIMUM_GRAY,
  PIXEL_CENTER,
  RED_LUMA_WEIGHT,
  RGBA_CHANNEL_COUNT,
  WARPED_GRID_SIZE,
} = GRID_VISION;
const MAXIMUM_IMAGE_SIDE = 640;
const FAINT_THRESHOLD_SENSITIVITY = 0.06;
const MINIMUM_FUSED_SCORE = 8;
const SQUARE_SIDE_TOLERANCE = 0.08;
const VISIBLE_INSET = 1;
const INNER_LINES = [1, 2, 3, 4, 5, 6, 7, 8];
const WARPED_TARGET_CORNERS: readonly PointInterface[] = [
  { x: 0, y: 0 },
  { x: WARPED_GRID_SIZE, y: 0 },
  { x: WARPED_GRID_SIZE, y: WARPED_GRID_SIZE },
  { x: 0, y: WARPED_GRID_SIZE },
];

const toLuma = ({ width, height, data: source }: RgbaImageInterface): GrayImageInterface => {
  const data = new Float32Array(width * height);
  const channelCount = RGBA_CHANNEL_COUNT;
  const red = RED_LUMA_WEIGHT;
  const green = GREEN_LUMA_WEIGHT;
  const blue = BLUE_LUMA_WEIGHT;
  const { length } = data;

  for (let index = 0, offset = 0; index < length; index += 1, offset += channelCount) {
    data[index] = red * source[offset]! + green * source[offset + 1]! + blue * source[offset + 2]!;
  }

  return { width, height, data };
};

const measureDownscale = (image: GrayImageInterface): number =>
  Math.max(1, Math.max(image.width, image.height) / MAXIMUM_IMAGE_SIDE);

const invertGray = (image: GrayImageInterface): GrayImageInterface => ({
  ...image,
  data: invertLevels(image.data),
});

const projectPoint = (homography: Float64Array, x: number, y: number): PointInterface => {
  const [h00 = 0, h01 = 0, h02 = 0, h10 = 0, h11 = 0, h12 = 0, h20 = 0, h21 = 0, h22 = 0] =
    homography;
  const depth = h20 * x + h21 * y + h22;

  return { x: (h00 * x + h01 * y + h02) / depth, y: (h10 * x + h11 * y + h12) / depth };
};

const projectBoardPoint = (
  { homography, rowOffsets }: Pick<WarpedBoardInterface, "homography" | "rowOffsets">,
  x: number,
  y: number,
): PointInterface => projectPoint(homography, x, y + (rowOffsets?.[Math.floor(x)] ?? 0));

const readBoard = (
  luma: GrayImageInterface,
  corners: readonly PointInterface[],
  knownIsDarkInk: boolean | null = null,
) => {
  const homography = solveHomography(WARPED_TARGET_CORNERS, corners);

  if (homography === null) {
    return null;
  }

  const board = warpBoard(luma, homography, null);
  const isDarkInk = knownIsDarkInk ?? hasDarkInk(board);
  const gray = isDarkInk ? board : invertGray(board);

  return {
    corners,
    homography,
    isDarkInk,
    gray,
    rowOffsets: null,
    mask: adaptiveThreshold(gray, CELL_THRESHOLD_RADIUS, CELL_THRESHOLD_SENSITIVITY),
  };
};

const readFaintBoard = (luma: GrayImageInterface, corners: readonly PointInterface[]) => {
  const board = readBoard(luma, corners);

  if (board === null) {
    return null;
  }

  const mask = adaptiveThreshold(board.gray, CELL_THRESHOLD_RADIUS, FAINT_THRESHOLD_SENSITIVITY);

  return scoreBoard(mask, INNER_LINES) === -Infinity ? null : { ...board, mask };
};

const readOrdinaryBoard = (luma: GrayImageInterface, corners: readonly PointInterface[]) => {
  const board = readBoard(luma, corners);

  return board?.isDarkInk === true && scoreBoard(board.mask) === -Infinity
    ? straightenBoard(luma, board)
    : board;
};

const refitBoard = <Board extends WarpedBoardInterface>(
  luma: GrayImageInterface,
  board: Board | null,
  fitCorners: (mask: BinaryImageInterface) => PointInterface[] | null,
) => {
  if (board === null || board.rowOffsets !== null) {
    return board;
  }

  const corners = fitCorners(keepThinInk(board.mask, LINE_BAND));

  return corners === null
    ? board
    : (readBoard(
        luma,
        corners.map((corner) => projectPoint(board.homography, corner.x, corner.y)),
        board.isDarkInk,
      ) ?? board);
};

const readFusedBoard = (luma: GrayImageInterface, corners: readonly PointInterface[]) => {
  const board = refitBoard(
    luma,
    refitBoard(luma, readBoard(luma, corners), fitGridCorners),
    fitGridCorners,
  );
  const left = Math.min(...corners.map((corner) => corner.x)) + VISIBLE_INSET;
  const right = Math.max(...corners.map((corner) => corner.x)) - VISIBLE_INSET;
  const top = Math.min(...corners.map((corner) => corner.y)) + VISIBLE_INSET;
  const bottom = Math.max(...corners.map((corner) => corner.y)) - VISIBLE_INSET;

  return board === null
    ? null
    : {
        ...board,
        mask: {
          ...board.mask,
          data: board.mask.data.map((value, index) => {
            const { x, y } = projectBoardPoint(
              board,
              (index % WARPED_GRID_SIZE) + PIXEL_CENTER,
              Math.floor(index / WARPED_GRID_SIZE) + PIXEL_CENTER,
            );

            return x < left || x > right || y < top || y > bottom ? 0 : value;
          }),
        },
      };
};

const isSudokuBoard = (
  luma: GrayImageInterface,
  board: Pick<WarpedBoardInterface, "isDarkInk" | "homography" | "rowOffsets">,
): boolean => hasNineCells(luma, board.isDarkInk, (x, y) => projectBoardPoint(board, x, y));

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
            lattice.corners.map((corner) => ({ x: corner.x * scale, y: corner.y * scale })),
          ),
          refineGridCorners,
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

  return board === null || lattice === null || !isSudokuBoard(luma, board)
    ? null
    : {
        ...board,
        isConfident: lattice.isConfident,
        gray: {
          ...board.gray,
          data: board.gray.data.map((value, index) => (isHidden(index) ? MAXIMUM_GRAY : value)),
        },
        mask: {
          ...board.mask,
          data: board.mask.data.map((value, index) => (isHidden(index) ? 0 : value)),
        },
      };
};

const findBestBoardMask = (
  luma: GrayImageInterface,
  candidates: readonly PointInterface[][],
  readCandidate: (
    source: GrayImageInterface,
    corners: readonly PointInterface[],
  ) => WarpedBoardInterface | null,
) =>
  candidates
    .filter(
      (corners, index) =>
        candidates.findIndex((other) =>
          other.every(
            (corner, order) => corner.x === corners[order]?.x && corner.y === corners[order].y,
          ),
        ) === index,
    )
    .map((corners) =>
      corners.map((corner) => ({
        x: corner.x * measureDownscale(luma),
        y: corner.y * measureDownscale(luma),
      })),
    )
    .map((corners) => readCandidate(luma, corners))
    .filter((board) => board !== null)
    .map((board) => ({ ...board, score: scoreBoard(board.mask) }))
    .filter((board) => board.score > -Infinity)
    .reduce<(WarpedBoardInterface & { readonly score: number }) | null>(
      (best, board) => (best === null || board.score > best.score ? board : best),
      null,
    );

const findFaintBoard = (luma: GrayImageInterface, candidates: readonly PointInterface[][]) => {
  const board = refitBoard(
    luma,
    findBestBoardMask(luma, candidates, readFaintBoard),
    refineGridCorners,
  );

  return board === null ? null : readBoard(luma, board.corners, board.isDarkInk);
};

const isSquareBoard = (corners: readonly PointInterface[]): boolean => {
  const sides = corners.map((corner, index) => {
    const next = corners[(index + 1) % corners.length] ?? corner;

    return Math.hypot(next.x - corner.x, next.y - corner.y);
  });

  return Math.max(...sides) <= Math.min(...sides) * (1 + SQUARE_SIDE_TOLERANCE);
};

const isSameBoard = (
  corners: readonly PointInterface[],
  others: readonly PointInterface[],
): boolean => {
  const [first = { x: 0, y: 0 }, second = first] = corners;
  const cellSide = Math.hypot(second.x - first.x, second.y - first.y) / GRID_SIZE;

  return corners.every((corner, index) => {
    const other = others[index] ?? corner;

    return Math.hypot(corner.x - other.x, corner.y - other.y) <= cellSide / 2;
  });
};

export const findGridBoard = (image: RgbaImageInterface, sourceScale: number) => {
  if (
    image.width <= 0 ||
    image.height <= 0 ||
    image.data.length < image.width * image.height * RGBA_CHANNEL_COUNT
  ) {
    return null;
  }

  const luma = toLuma(image);
  const gray = downscaleLuma(luma, measureDownscale(luma));
  const darkCandidates = findGridCorners(gray, false);
  const darkBoard = findBestBoardMask(luma, darkCandidates, readOrdinaryBoard);
  const lightCandidates = darkBoard === null ? findGridCorners(invertGray(gray), false) : [];
  const plainBoard = darkBoard ?? findBestBoardMask(luma, lightCandidates, readOrdinaryBoard);
  const latticeBoard = plainBoard === null ? readLatticeBoard(luma, gray) : null;
  const fusedBoard =
    plainBoard === null && (latticeBoard === null || !latticeBoard.isConfident)
      ? (findBestBoardMask(luma, findGridCorners(gray, true), readFusedBoard) ??
        findBestBoardMask(luma, findGridCorners(invertGray(gray), true), readFusedBoard))
      : null;
  const isFusedTrusted =
    fusedBoard !== null &&
    (fusedBoard.score >= MINIMUM_FUSED_SCORE || isSquareBoard(fusedBoard.corners)) &&
    (latticeBoard === null || !isSameBoard(fusedBoard.corners, latticeBoard.corners));
  const foundBoard =
    plainBoard ??
    (isFusedTrusted ? fusedBoard : null) ??
    latticeBoard ??
    fusedBoard ??
    findFaintBoard(luma, [...darkCandidates, ...lightCandidates]) ??
    findFaintBoard(luma, [
      ...findGridCorners(gray, false, FAINT_THRESHOLD_SENSITIVITY),
      ...findGridCorners(invertGray(gray), false, FAINT_THRESHOLD_SENSITIVITY),
    ]);

  if (foundBoard === null || !isSudokuBoard(luma, foundBoard)) {
    return null;
  }

  const closerRegion = findCloserRegion(foundBoard.corners, image, sourceScale);

  return closerRegion === null
    ? { closerRegion, board: refitBoard(luma, plainBoard, refineGridCorners) ?? foundBoard }
    : { closerRegion, board: null };
};
