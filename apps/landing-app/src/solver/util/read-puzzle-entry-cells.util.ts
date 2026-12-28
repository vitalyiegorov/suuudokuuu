import { parsePuzzleText } from "@suuudokuuu/encoder";

import { ENTRY_DIGIT_PATTERN } from "../constant/entry-digit-pattern.constant.ts";
import { ENTRY_GRID } from "../constant/entry-grid.constant.ts";

const BLANK_MARKERS = new Set([".", "0", "-", "x", "X", "*", "_"]);
const LINE_BREAK_PATTERN = /\r?\n/u;
const SEPARATOR_LINE_PATTERN = /^[\s|+=-]+$/u;
const BOX_CORNER_PATTERN = /[+=]/u;

const readLineCells = (line: string): string[] =>
  Array.from(line)
    .filter((character) => ENTRY_DIGIT_PATTERN.test(character) || BLANK_MARKERS.has(character))
    .map((character) =>
      ENTRY_DIGIT_PATTERN.test(character) ? character : ENTRY_GRID.BLANK_CHARACTER,
    );

const isSeparatorLine = (line: string): boolean =>
  SEPARATOR_LINE_PATTERN.test(line) &&
  (BOX_CORNER_PATTERN.test(line) || readLineCells(line).length > ENTRY_GRID.SIZE);

export const readPuzzleEntryCells = (value: string): string[] => {
  const cells = value
    .split(LINE_BREAK_PATTERN)
    .filter((line) => !isSeparatorLine(line))
    .flatMap(readLineCells);

  return cells.length === ENTRY_GRID.CELL_COUNT
    ? cells
    : Array.from(parsePuzzleText(value) ?? cells);
};
