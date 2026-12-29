import { describe, expect, it } from "bun:test";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

import { createCanvas, GlobalFonts } from "@napi-rs/canvas";

import { createFlatGridRenderer } from "../../scripts/shared/render-flat-grid.ts";
import { SeededRandom } from "../../scripts/shared/seeded-random.ts";
import { GridRecognitionKindEnum, recognizeGrid } from "../../src/index.ts";

const BOARD_COUNT = 100;
const TABLE_IMAGE_SIZE = 500;
const TABLE_INSET = 25;
const TABLE_LINE_WIDTH = 6;
const TABLE_SIZE = 450;
const TABLE_LINE_POSITIONS = [1, 2].map((line) => TABLE_INSET + (line * TABLE_SIZE) / 3);
const MINIMUM_FOUND_RATIO = 0.98;
const SEED_STEP = 7919;
const CLUE_PROBABILITY = 0.35;
const PAGE_RATIO = { width: 1.3, height: 1.2 };
const BOARD_SCALE = 0.8;
const MAXIMUM_TILT = { minimum: -0.15, maximum: 0.15 };
const MAXIMUM_SHEAR = { minimum: -0.06, maximum: 0.06 };
const BLUR_RADIUS = { minimum: 0.6, maximum: 1.4 };
const LOCATE_ONLY_SOURCE_SCALE = 2;
const FONT_FAMILY = "BoxedBoardInter";
const FONT_FILES = ["400Regular/Inter_400Regular.ttf", "700Bold/Inter_700Bold.ttf"];
const MAXIMUM_CUT_RATIO = 0.01;
const MAXIMUM_REGION_RATIO = 1.45;

const interDirectory = dirname(
  createRequire(import.meta.url).resolve("@expo-google-fonts/inter/package.json"),
);

for (const file of FONT_FILES) {
  GlobalFonts.registerFromPath(join(interDirectory, file), FONT_FAMILY);
}

const photographBoxedBoard = (seed: number) => {
  const random = new SeededRandom(seed * SEED_STEP);
  const flat = createFlatGridRenderer(random, 1)(random.puzzle(CLUE_PROBABILITY), FONT_FAMILY);
  const photo = createCanvas(
    Math.round(flat.width * PAGE_RATIO.width),
    Math.round(flat.height * PAGE_RATIO.height),
  );
  const context = photo.getContext("2d");

  context.fillStyle = "rgb(200, 196, 190)";
  context.fillRect(0, 0, photo.width, photo.height);
  context.translate(photo.width / 2, photo.height / 2);
  context.rotate(random.between(MAXIMUM_TILT));
  context.transform(1, random.between(MAXIMUM_SHEAR), random.between(MAXIMUM_SHEAR), 1, 0, 0);
  context.scale(BOARD_SCALE, BOARD_SCALE);
  context.filter = `blur(${random.between(BLUR_RADIUS).toFixed(2)}px)`;
  context.drawImage(flat, -flat.width / 2, -flat.height / 2);

  const middleRow = flat.getContext("2d").getImageData(0, flat.height / 2, flat.width, 1).data;
  const inset = Math.floor(
    middleRow.findIndex((channel, index) => channel !== middleRow[index % 4]) / 4,
  );
  const sides = [inset - flat.width / 2, flat.width / 2 - inset];
  const transform = context.getTransform();
  const corners = sides.flatMap((x) => sides.map((y) => transform.transformPoint({ x, y })));

  if (seed % 2 === 0) {
    context.resetTransform();
    context.filter = "none";
    context.globalCompositeOperation = "difference";
    context.fillStyle = "white";
    context.fillRect(0, 0, photo.width, photo.height);
  }

  return {
    image: context.getImageData(0, 0, photo.width, photo.height),
    boardX: corners.map(({ x }) => x),
    boardY: corners.map(({ y }) => y),
  };
};

const isAroundBoard = (start: number, length: number, board: readonly number[]): boolean => {
  const side = Math.max(...board) - Math.min(...board);

  return (
    start <= Math.min(...board) + MAXIMUM_CUT_RATIO * side &&
    start + length >= Math.max(...board) - MAXIMUM_CUT_RATIO * side &&
    length <= MAXIMUM_REGION_RATIO * side
  );
};

const isBoardFound = (seed: number): boolean => {
  const { image, boardX, boardY } = photographBoxedBoard(seed);
  const result = recognizeGrid(image, LOCATE_ONLY_SOURCE_SCALE);

  if (result.kind !== GridRecognitionKindEnum.LOCATED) {
    return false;
  }

  const { x, y, width, height } = result.closerRegion;

  return (
    isAroundBoard(x * image.width, width * image.width, boardX) &&
    isAroundBoard(y * image.height, height * image.height, boardY)
  );
};

describe("recognizeGrid on blurred and tilted light and dark boards of separate boxes", () => {
  it("should find at least 98% of the boards", () => {
    const foundCount = Array.from({ length: BOARD_COUNT }, (_, index) =>
      isBoardFound(index + 1),
    ).filter(Boolean).length;

    expect(foundCount / BOARD_COUNT).toBeGreaterThanOrEqual(MINIMUM_FOUND_RATIO);
  });

  it("should not take a table of three rows with faint lines for a board", () => {
    const table = createCanvas(TABLE_IMAGE_SIZE, TABLE_IMAGE_SIZE);
    const context = table.getContext("2d");

    context.fillStyle = "rgb(240, 240, 240)";
    context.fillRect(0, 0, TABLE_IMAGE_SIZE, TABLE_IMAGE_SIZE);
    context.fillStyle = "rgb(216, 216, 216)";
    for (const position of TABLE_LINE_POSITIONS) {
      context.fillRect(position, TABLE_INSET, TABLE_LINE_WIDTH, TABLE_SIZE);
      context.fillRect(TABLE_INSET, position, TABLE_SIZE, TABLE_LINE_WIDTH);
    }
    context.lineWidth = 2;
    context.strokeStyle = "rgb(40, 40, 40)";
    context.strokeRect(TABLE_INSET, TABLE_INSET, TABLE_SIZE, TABLE_SIZE);

    expect(recognizeGrid(context.getImageData(0, 0, TABLE_IMAGE_SIZE, TABLE_IMAGE_SIZE)).kind).toBe(
      GridRecognitionKindEnum.GRID_NOT_FOUND,
    );
  });
});
