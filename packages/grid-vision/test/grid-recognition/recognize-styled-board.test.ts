import { describe, expect, it } from "bun:test";

import { Path2D, createCanvas } from "@napi-rs/canvas";

import {
  WHOLE_IMAGE_REGION,
  drawCanvasRegion,
  readCanvasImage,
} from "../../scripts/shared/read-canvas-region.ts";
import { SeededRandom } from "../../scripts/shared/seeded-random.ts";
import { GridRecognitionKindEnum, recognizeGrid } from "../../src/index.ts";

import type { SKRSContext2D } from "@napi-rs/canvas";

const PUZZLE = "..4135.27.5....13....2..945.1.6357.4.274.5..6.3.....4751..7....9514.4..5..367...5";
const GRID_SIZE = 9;
const CELL_SIZE = 46;
const BOARD_SIZE = GRID_SIZE * CELL_SIZE;
const BOARD_X = 93;
const BOARD_Y = 300;
const PAGE_WIDTH = 600;
const PAGE_HEIGHT = 1100;
const DIGIT_SIZE_RATIO = 0.62;
const PENCIL_SIZE_RATIO = 0.22;
const PENCIL_MARKS = ["1", "5", "9"];
const PIXEL_OFFSET = 0.5;
const PENCIL_MARK_STEP = CELL_SIZE / 3;
const CHAIN_LINES_IN_CELLS = ["0.2 1.5 8.8 1.5", "4.5 1.5 4.5 5.5", "0.5 6.5 6.5 6.5"];
const GREEN_CELL_MASK = [
  "..g......",
  "..g......",
  "..g......",
  "..g......",
  "..g......",
  "..g......",
  ".........",
  ".........",
  ".....gggg",
].join("");
const HINT_CARD_GAP = 14;
const HINT_CARD_OVERHANG = 60;
const HINT_CARD_HEIGHT = 150;
const HINT_CARD_RADIUS = 24;
const HINT_TEXT_OFFSET = 60;
const TITLE_X = 40;
const TITLE_Y = 220;
const ARROW_SPREAD = 4;
const HIGH_QUALITY = 90;
const CHAIN_CELLS = [
  [0, 0],
  [2, 1],
  [4, 2],
  [5, 1],
] as const;
const DENSE_CHAIN_CELLS = [
  [5, 1],
  [6, 5],
  [5, 2],
  [4, 1],
  [1, 2],
  [2, 3],
  [0, 4],
  [0, 1],
] as const;
const PENCIL_STROKES = [
  "M-6 -5 L1 -11 L-1 10 M-7 10 L5 10",
  "M-6 -10 L7 -10 Q0 0 -3 10",
  "M4 -10 L-7 3 L7 3 M4 -10 L3 10",
  "M-6 -5 C-5 -14 10 -12 6 -4 Q4 0 -7 10 L6 10",
  "M6 -3 C5 -16 -8 -11 -6 -3 C-4 4 5 0 6 -4 Q6 10 -5 10",
];
const PENCIL_WIDTH = 2.3;
const BEND = 24;
const SHIFTED_ENTRIES = "17429";
const ENTRY_ROW = 5;
const ENTRY_COLUMN = 2;
const ENTRY_SHIFT = 7;
const FIRST_ENTRY = ENTRY_ROW * GRID_SIZE + ENTRY_COLUMN;
const ENTRY_END = FIRST_ENTRY + SHIFTED_ENTRIES.length;
const PUZZLE_WITH_ENTRIES = `${PUZZLE.slice(0, FIRST_ENTRY)}${SHIFTED_ENTRIES}${PUZZLE.slice(ENTRY_END)}`;
const READS = [
  { isSmooth: true, quality: HIGH_QUALITY },
  { isSmooth: false, quality: 75 },
];

interface SceneInterface {
  readonly weight?: string;
  readonly name: string;
  readonly page: string;
  readonly board: string;
  readonly line: string;
  readonly ink: string;
  readonly pencil: string | null;
  readonly paintCell: (cell: number) => readonly [string, string] | null;
  readonly drawOverlay: (context: SKRSContext2D) => void;
}

const drawChainLines = (context: SKRSContext2D): void => {
  context.strokeStyle = "#e02020";
  context.lineWidth = 3;
  context.beginPath();
  for (const line of CHAIN_LINES_IN_CELLS) {
    const [fromX = 0, fromY = 0, toX = 0, toY = 0] = line
      .split(" ")
      .map((position) => Number(position) * CELL_SIZE);

    context.moveTo(BOARD_X + fromX, BOARD_Y + fromY);
    context.lineTo(BOARD_X + toX, BOARD_Y + toY);
  }
  context.stroke();
};

const CHAIN_SCENE: SceneInterface = {
  name: "chain lines drawn across digits and pencil marks",
  page: "#ffffff",
  board: "#ffffff",
  line: "#222222",
  ink: "#111111",
  pencil: "#555555",
  paintCell: () => null,
  drawOverlay: drawChainLines,
};

const SCENES: SceneInterface[] = [
  {
    name: "a dimmed board with white digits on green cells under a hint card",
    page: "#0e1113",
    board: "#7a7a7a",
    line: "#3a3a3a",
    ink: "#141414",
    pencil: null,
    paintCell: (cell) => {
      if (GREEN_CELL_MASK[cell] === "g") {
        return ["#3fbf5a", "#ffffff"];
      }

      return cell % GRID_SIZE === 2 ? ["#ffffff", "#141414"] : null;
    },
    drawOverlay: (context) => {
      context.fillStyle = "#ffffff";
      context.beginPath();
      context.roundRect(
        BOARD_X - HINT_CARD_OVERHANG,
        BOARD_Y + BOARD_SIZE + HINT_CARD_GAP,
        BOARD_SIZE + 2 * HINT_CARD_OVERHANG,
        HINT_CARD_HEIGHT,
        HINT_CARD_RADIUS,
      );
      context.fill();
      context.fillStyle = "#222222";
      context.font = "26px sans-serif";
      context.fillText(
        "Last Possible Number",
        PAGE_WIDTH / 2,
        BOARD_Y + BOARD_SIZE + HINT_TEXT_OFFSET,
      );
    },
  },
  {
    name: "a dim violet board with light highlighted cells",
    page: "#0e1113",
    board: "#5b4a60",
    line: "#2c2230",
    ink: "#1a1020",
    pencil: "#3a2a40",
    paintCell: (cell) =>
      cell < GRID_SIZE || cell % GRID_SIZE === 5 ? ["#f2d4f0", "#1a1020"] : null,
    drawOverlay: (context) => {
      context.strokeStyle = "#c03fb0";
      context.lineWidth = 4;
      context.strokeRect(BOARD_X, BOARD_Y, BOARD_SIZE, CELL_SIZE);
    },
  },
  CHAIN_SCENE,
];

const drawCell = (context: SKRSContext2D, scene: SceneInterface, cell: number): void => {
  const left = BOARD_X + (cell % GRID_SIZE) * CELL_SIZE;
  const top = BOARD_Y + Math.floor(cell / GRID_SIZE) * CELL_SIZE;
  const paint = scene.paintCell(cell);

  const [fill, ink] = paint ?? [null, scene.ink];

  if (fill !== null) {
    context.fillStyle = fill;
    context.fillRect(left, top, CELL_SIZE, CELL_SIZE);
  }

  if (PUZZLE[cell] !== ".") {
    context.fillStyle = ink;
    context.font = `${scene.weight ?? "normal"} ${Math.round(CELL_SIZE * DIGIT_SIZE_RATIO)}px sans-serif`;
    context.fillText(PUZZLE.charAt(cell), left + CELL_SIZE / 2, top + CELL_SIZE / 2 + 1);
  } else if (scene.pencil !== null) {
    context.fillStyle = scene.pencil;
    context.font = `${Math.round(CELL_SIZE * PENCIL_SIZE_RATIO)}px sans-serif`;
    PENCIL_MARKS.forEach((mark, order) => {
      context.fillText(
        mark,
        left + (order + PIXEL_OFFSET) * PENCIL_MARK_STEP,
        top + (order + PIXEL_OFFSET) * PENCIL_MARK_STEP,
      );
    });
  }
};

const renderScene = (scene: SceneInterface) => {
  const canvas = createCanvas(PAGE_WIDTH, PAGE_HEIGHT);
  const context = canvas.getContext("2d");

  context.fillStyle = scene.page;
  context.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);
  context.fillStyle = "#9aa0a6";
  context.font = "28px sans-serif";
  context.fillText("What is this method?", TITLE_X, TITLE_Y);
  context.fillStyle = scene.board;
  context.fillRect(BOARD_X, BOARD_Y, BOARD_SIZE, BOARD_SIZE);
  context.textAlign = "center";
  context.textBaseline = "middle";
  for (let cell = 0; cell < PUZZLE.length; cell += 1) {
    drawCell(context, scene, cell);
  }
  context.strokeStyle = scene.line;
  for (let line = 0; line <= GRID_SIZE; line += 1) {
    context.lineWidth = line % 3 === 0 ? 3 : 1;
    context.beginPath();
    context.moveTo(BOARD_X + line * CELL_SIZE, BOARD_Y);
    context.lineTo(BOARD_X + line * CELL_SIZE, BOARD_Y + BOARD_SIZE);
    context.moveTo(BOARD_X, BOARD_Y + line * CELL_SIZE);
    context.lineTo(BOARD_X + BOARD_SIZE, BOARD_Y + line * CELL_SIZE);
    context.stroke();
  }
  scene.drawOverlay(context);

  return canvas;
};

describe("recognizeGrid on styled and annotated boards", () => {
  describe.each(SCENES)("$name", (scene) => {
    const canvas = renderScene(scene);

    it.each(READS)(
      "should read every cell without flagging a clue at %o",
      ({ isSmooth, quality }) => {
        expect(
          recognizeGrid(
            readCanvasImage(drawCanvasRegion(canvas, WHOLE_IMAGE_REGION, isSmooth), quality),
          ),
        ).toMatchObject({
          kind: GridRecognitionKindEnum.RECOGNIZED,
          puzzleString: PUZZLE,
          handwritten: Array.from(PUZZLE, () => false),
        });
      },
    );
  });
});

const drawBoxedChain = (
  context: SKRSContext2D,
  cells: readonly (readonly [number, number])[] = CHAIN_CELLS,
  seed = 7,
): void => {
  const random = new SeededRandom(seed);
  const side = PENCIL_MARK_STEP;
  const inset = side / 2;
  const nodes = cells.map(([column, row]) => {
    const shift = random.pick([-side, 0, side]);

    return {
      x: BOARD_X + (column + PIXEL_OFFSET) * CELL_SIZE + shift,
      y: BOARD_Y + (row + PIXEL_OFFSET) * CELL_SIZE + shift,
    };
  });

  context.lineWidth = 2;
  nodes.forEach(({ x, y }, index) => {
    const previous = nodes[index - 1];

    context.strokeStyle = "#2a62d0";
    context.strokeRect(x - inset, y - inset, side, side);
    if (previous) {
      context.save();
      context.translate(x, y);
      context.rotate(Math.atan2(previous.y - y, previous.x - x));
      context.strokeStyle = "#d02a2a";
      context.setLineDash([7, 4]);
      context.beginPath();
      context.moveTo(inset, 0);
      context.lineTo(Math.hypot(previous.y - y, previous.x - x) - inset, 0);
      context.stroke();
      context.setLineDash([]);
      context.beginPath();
      context.moveTo(side, -ARROW_SPREAD);
      context.lineTo(inset, 0);
      context.lineTo(side, ARROW_SPREAD);
      context.stroke();
      context.restore();
    }
  });
};

describe("recognizeGrid on a chain of boxed candidates", () => {
  const canvas = renderScene({ ...CHAIN_SCENE, drawOverlay: drawBoxedChain });

  it.each([true, false])("should ignore dashed diagonal arrows with smoothing %s", (smooth) => {
    const resized = drawCanvasRegion(canvas, WHOLE_IMAGE_REGION, smooth);

    for (const quality of [HIGH_QUALITY, 70]) {
      expect(recognizeGrid(readCanvasImage(resized, quality))).toMatchObject({
        kind: GridRecognitionKindEnum.RECOGNIZED,
        puzzleString: PUZZLE,
      });
    }
  });
});

it.each(READS)(
  "should ignore eight boxed candidates linked by arrows at %o",
  ({ isSmooth, quality }) => {
    const canvas = renderScene({
      ...CHAIN_SCENE,
      drawOverlay: (context) => drawBoxedChain(context, DENSE_CHAIN_CELLS, 3),
    });

    expect(
      recognizeGrid(
        readCanvasImage(drawCanvasRegion(canvas, WHOLE_IMAGE_REGION, isSmooth), quality),
      ),
    ).toMatchObject({ kind: GridRecognitionKindEnum.RECOGNIZED, puzzleString: PUZZLE });
  },
);

it.each([BEND, -BEND])("should read pencil strokes on a page bent by %i pixels", (bend) => {
  const flat = renderScene({
    ...CHAIN_SCENE,
    pencil: null,
    drawOverlay: (context) => {
      context.strokeStyle = "#868686";
      context.lineWidth = PENCIL_WIDTH;
      context.lineCap = "round";
      context.lineJoin = "round";
      PENCIL_STROKES.forEach((path, column) => {
        context.save();
        context.translate(
          BOARD_X + (ENTRY_COLUMN + column + PIXEL_OFFSET) * CELL_SIZE,
          BOARD_Y + (ENTRY_ROW + PIXEL_OFFSET) * CELL_SIZE,
        );
        context.stroke(new Path2D(path));
        context.restore();
      });
    },
  });
  const page = createCanvas(PAGE_WIDTH, PAGE_HEIGHT);
  const context = page.getContext("2d");

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);
  for (let x = 0; x < PAGE_WIDTH; x += 1) {
    const fraction = Math.max(0, Math.min(1, (x - BOARD_X) / BOARD_SIZE));
    const shift = Math.round(bend * (1 - fraction) ** 4);

    context.drawImage(flat, x, 0, 1, PAGE_HEIGHT, x, shift, 1, PAGE_HEIGHT);
  }

  const resized = drawCanvasRegion(page, WHOLE_IMAGE_REGION, true);

  expect(recognizeGrid(readCanvasImage(resized, HIGH_QUALITY))).toMatchObject({
    kind: GridRecognitionKindEnum.RECOGNIZED,
    puzzleString: PUZZLE_WITH_ENTRIES,
    handwritten: Array.from(PUZZLE, (_, index) => index >= FIRST_ENTRY && index < ENTRY_END),
  });
});

it.each(READS)(
  "should keep thin off-center entries beside bold clues and a chain at %o",
  ({ isSmooth, quality }) => {
    const canvas = renderScene({
      ...CHAIN_SCENE,
      weight: "bold",
      drawOverlay: (context) => {
        drawBoxedChain(context);
        context.fillStyle = "#145adb";
        context.font = `${Math.round(CELL_SIZE * DIGIT_SIZE_RATIO)}px sans-serif`;
        Array.from(SHIFTED_ENTRIES).forEach((digit, column) => {
          context.fillText(
            digit,
            BOARD_X + (ENTRY_COLUMN + column + PIXEL_OFFSET) * CELL_SIZE + ENTRY_SHIFT,
            BOARD_Y + (ENTRY_ROW + PIXEL_OFFSET) * CELL_SIZE,
          );
        });
      },
      pencil: null,
    });

    expect(
      recognizeGrid(
        readCanvasImage(drawCanvasRegion(canvas, WHOLE_IMAGE_REGION, isSmooth), quality),
      ),
    ).toMatchObject({
      kind: GridRecognitionKindEnum.RECOGNIZED,
      puzzleString: PUZZLE_WITH_ENTRIES,
    });
  },
);

it.each(["2", "4", "7", "9"])(
  "should keep a single oversized blue %s on an unmarked board",
  (digit) => {
    const canvas = renderScene({
      ...CHAIN_SCENE,
      pencil: null,
      drawOverlay: (context) => {
        context.fillStyle = "#145adb";
        context.font = "45px sans-serif";
        context.fillText(digit, BOARD_X + CELL_SIZE / 2, BOARD_Y + CELL_SIZE / 2);
      },
    });
    const resized = drawCanvasRegion(canvas, WHOLE_IMAGE_REGION, true);

    expect(recognizeGrid(readCanvasImage(resized, HIGH_QUALITY))).toMatchObject({
      kind: GridRecognitionKindEnum.RECOGNIZED,
      puzzleString: `${digit}${PUZZLE.slice(1)}`,
    });
  },
);
