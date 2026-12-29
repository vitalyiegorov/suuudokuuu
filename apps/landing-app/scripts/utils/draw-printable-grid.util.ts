import { deflateSync } from "node:zlib";

import { PDFRawStream, drawObject } from "pdf-lib";

import { PRINTABLE_PAGE } from "../../src/printable/constant/printable-page.constant.ts";
import { ENTRY_GRID } from "../../src/solver/constant/entry-grid.constant.ts";

import type { PrintableGridPlacementInterface } from "../../src/printable/interface/printable-grid-placement.interface.ts";
import type { PDFFont, PDFPage } from "pdf-lib";

const GRID_LENGTH = 9;
const BOX_LENGTH = 3;
const LINE_INDEXES = Array.from({ length: GRID_LENGTH + 1 }, (_, index) => index);
const THIN_LINE_SHARE = 0.018;
const THICK_LINE_SHARE = 0.075;
const THIN_LINE_GRAY = 0.55;
const FILLED_DIGIT_GRAY = 0.35;
const DIGIT_SHARE = 0.62;
const DIGIT_CAP_HEIGHT = 0.72;
const HELVETICA_DIGIT_WIDTH = 0.556;
const GIVEN_FONT_KEY = "Given";
const FILLED_FONT_KEY = "Filled";

export interface GridFontsInterface {
  readonly given: PDFFont;
  readonly filled: PDFFont;
}

export interface PlacedGridInterface {
  readonly placement: PrintableGridPlacementInterface;
  readonly digits: string;
  readonly givens: string;
}

const toPoints = (...values: number[]): string => values.map((value) => value.toFixed(2)).join(" ");

const buildLines = (
  { size, top, x }: PrintableGridPlacementInterface,
  indexes: readonly number[],
  overhang: number,
): string =>
  indexes
    .map((index) => (index * size) / GRID_LENGTH)
    .flatMap((offset) => [
      `${toPoints(x + offset, top + overhang)} m ${toPoints(x + offset, top - size - overhang)} l`,
      `${toPoints(x - overhang, top - offset)} m ${toPoints(x + size + overhang, top - offset)} l`,
    ])
    .join("\n");

const buildGridLines = (placement: PrintableGridPlacementInterface): string => {
  const cell = placement.size / GRID_LENGTH;
  const thickLine = cell * THICK_LINE_SHARE;
  const thinIndexes = LINE_INDEXES.filter((index) => index % BOX_LENGTH !== 0);
  const thickIndexes = LINE_INDEXES.filter((index) => index % BOX_LENGTH === 0);

  return [
    `${THIN_LINE_GRAY} G ${toPoints(cell * THIN_LINE_SHARE)} w`,
    buildLines(placement, thinIndexes, 0),
    `S 0 G ${toPoints(thickLine)} w`,
    buildLines(placement, thickIndexes, thickLine / 2),
    "S",
  ].join("\n");
};

const buildDigits = ({ size, top, x }: PrintableGridPlacementInterface, digits: string): string => {
  const cell = size / GRID_LENGTH;
  const fontSize = cell * DIGIT_SHARE;
  const digitLeft = x + (cell - fontSize * HELVETICA_DIGIT_WIDTH) / 2;
  const digitBaseline = top - (cell + fontSize * DIGIT_CAP_HEIGHT) / 2;

  return Array.from(digits, (digit, index) => {
    const position = toPoints(
      digitLeft + (index % GRID_LENGTH) * cell,
      digitBaseline - Math.floor(index / GRID_LENGTH) * cell,
    );

    return digit === ENTRY_GRID.BLANK_CHARACTER ? "" : `1 0 0 1 ${position} Tm (${digit}) Tj\n`;
  }).join("");
};

const buildGrid = ({ digits, givens, placement }: PlacedGridInterface): string => {
  const fontSize = toPoints((placement.size / GRID_LENGTH) * DIGIT_SHARE);
  const filledDigits = Array.from(digits, (digit, index) =>
    givens.charAt(index) === ENTRY_GRID.BLANK_CHARACTER ? digit : ENTRY_GRID.BLANK_CHARACTER,
  ).join("");

  return [
    buildGridLines(placement),
    `0 g BT /${GIVEN_FONT_KEY} ${fontSize} Tf`,
    buildDigits(placement, givens),
    `ET ${FILLED_DIGIT_GRAY} g BT /${FILLED_FONT_KEY} ${fontSize} Tf`,
    buildDigits(placement, filledDigits),
    "ET",
  ].join("\n");
};

const compressedDrawings = new Map<string, Uint8Array>();

const compressDrawing = (grids: readonly PlacedGridInterface[]): Uint8Array => {
  const key = grids
    .map(
      ({ digits, givens, placement: { size, top, x } }) =>
        `${digits}${givens}${toPoints(x, top, size)}`,
    )
    .join("|");
  const drawing =
    compressedDrawings.get(key) ?? new Uint8Array(deflateSync(grids.map(buildGrid).join("\n")));

  compressedDrawings.set(key, drawing);

  return drawing;
};

export const drawPrintableGrids = (
  page: PDFPage,
  grids: readonly PlacedGridInterface[],
  { filled, given }: GridFontsInterface,
): void => {
  const { context } = page.doc;
  const drawing = compressDrawing(grids);
  const reference = context.register(
    PDFRawStream.of(
      context.obj({
        Type: "XObject",
        Subtype: "Form",
        BBox: [0, 0, PRINTABLE_PAGE.WIDTH, PRINTABLE_PAGE.HEIGHT],
        Resources: { Font: { [GIVEN_FONT_KEY]: given.ref, [FILLED_FONT_KEY]: filled.ref } },
        Filter: "FlateDecode",
        Length: drawing.length,
      }),
      drawing,
    ),
  );

  page.pushOperators(drawObject(page.node.newXObject("Grids", reference)));
};
