import { describe, expect, it } from "bun:test";

import { createCanvas } from "@napi-rs/canvas";

import { createFlatGridRenderer } from "../../scripts/shared/render-flat-grid.ts";
import { SeededRandom } from "../../scripts/shared/seeded-random.ts";
import { GridRecognitionKindEnum, recognizeGrid } from "../../src/index.ts";

const BOARD_COUNT = 100;
const MINIMUM_FOUND_RATIO = 0.98;
const SEED_STEP = 7919;
const CLUE_PROBABILITY = 0.35;
const PAGE_RATIO = { width: 1.3, height: 1.2 };
const BOARD_SCALE = 0.8;
const MAXIMUM_TILT = { minimum: -0.15, maximum: 0.15 };
const MAXIMUM_SHEAR = { minimum: -0.06, maximum: 0.06 };
const BLUR_RADIUS = { minimum: 0.6, maximum: 1.4 };
const LOCATE_ONLY_SOURCE_SCALE = 2;

const photographBoxedBoard = (seed: number) => {
  const random = new SeededRandom(seed * SEED_STEP);
  const flat = createFlatGridRenderer(random, 1)(random.puzzle(CLUE_PROBABILITY), "sans-serif");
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

  if (seed % 2 === 0) {
    context.resetTransform();
    context.filter = "none";
    context.globalCompositeOperation = "difference";
    context.fillStyle = "white";
    context.fillRect(0, 0, photo.width, photo.height);
  }

  return context.getImageData(0, 0, photo.width, photo.height);
};

describe("recognizeGrid on blurred and tilted light and dark boards of separate boxes", () => {
  it("should find at least 98% of the boards", () => {
    const foundCount = Array.from({ length: BOARD_COUNT }, (_, index) =>
      recognizeGrid(photographBoxedBoard(index + 1), LOCATE_ONLY_SOURCE_SCALE),
    ).filter(({ kind }) => kind !== GridRecognitionKindEnum.GRID_NOT_FOUND).length;

    expect(foundCount / BOARD_COUNT).toBeGreaterThanOrEqual(MINIMUM_FOUND_RATIO);
  });

  it("should not take a table of three rows with faint lines for a board", () => {
    const table = createCanvas(500, 500);
    const context = table.getContext("2d");

    context.fillStyle = "rgb(240, 240, 240)";
    context.fillRect(0, 0, 500, 500);
    context.fillStyle = "rgb(216, 216, 216)";
    for (const position of [172, 322]) {
      context.fillRect(position, 25, 6, 450);
      context.fillRect(25, position, 450, 6);
    }
    context.lineWidth = 2;
    context.strokeStyle = "rgb(40, 40, 40)";
    context.strokeRect(25, 25, 450, 450);

    expect(recognizeGrid(context.getImageData(0, 0, 500, 500)).kind).toBe(
      GridRecognitionKindEnum.GRID_NOT_FOUND,
    );
  });
});
