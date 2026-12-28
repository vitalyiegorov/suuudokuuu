import { isDefined, isNotEmptyString } from "@rnw-community/shared";

import { GRID_CELL_COUNT } from "../../@generic/constant/grid-cell-count.constant.ts";
import { GRID_EMPTY_CELL } from "../../@generic/constant/grid-empty-cell.constant.ts";
import { GRID_SIZE } from "../../@generic/constant/grid-size.constant.ts";

const DASHED_ROW = "-".repeat(GRID_SIZE);
const SEPARATED_ROW_COUNT = 11;
const ROW_PATTERN = /^[\d.*_-]{9}$/u;
const WORDS_PATTERN = /[^\d.*_+=-]+/u;
const TOKEN_DELIMITER_PATTERN = /[\s?&#=/,;()[\]{}"'`]+/gu;

const formatCells = (cells: string): string => cells.replaceAll(/[0*_-]/gu, GRID_EMPTY_CELL);

const readTokenCells = (token: string): string | null => {
  const cells =
    /^(?=[-+]*\+)[-+]+$/u.test(token) || /^-{10,80}$/u.test(token)
      ? ""
      : token.replaceAll(/[+|]/gu, "");

  return /^[\d.*_-]*$/u.test(cells) ? formatCells(cells) : null;
};

const readTokens = function* (text: string): Generator<string> {
  let startIndex = 0;

  for (const delimiter of text.matchAll(TOKEN_DELIMITER_PATTERN)) {
    yield text.slice(startIndex, delimiter.index);
    startIndex = delimiter.index + delimiter[0].length;
  }

  yield text.slice(startIndex);
};

const readDecodedTokens = function* (text: string): Generator<string> {
  for (const token of readTokens(text)) {
    yield* readTokens(
      token.replaceAll(/%[\dA-F]{2}/giu, (encoded) =>
        String.fromCharCode(Number(`0x${encoded.slice(1)}`)),
      ),
    );
  }
};

const readTokenGrid = (text: string): string | null => {
  const tokenCells: string[] = [];
  let candidate = "";

  for (const token of readDecodedTokens(text)) {
    const cells = readTokenCells(token);

    if (!isDefined(cells)) {
      candidate = "";
      tokenCells.length = 0;
    } else if (isNotEmptyString(cells)) {
      candidate += cells;
      tokenCells.push(cells);

      while (candidate.length > GRID_CELL_COUNT) {
        candidate = candidate.slice(tokenCells.shift()?.length);
      }

      if (candidate.length === GRID_CELL_COUNT) {
        return candidate;
      }
    }
  }

  return null;
};

const readBlock = (rows: readonly string[]): string | null => {
  const hasBoxSeparators =
    rows.length === SEPARATED_ROW_COUNT && rows[3] === DASHED_ROW && rows[7] === DASHED_ROW;
  const gridRows = hasBoxSeparators
    ? rows.filter((_, index) => index !== 3 && index !== 7)
    : rows.slice(0, GRID_SIZE);

  return gridRows.length === GRID_SIZE ? formatCells(gridRows.join("")) : null;
};

const readGridLines = (text: string): string | null => {
  let rows: string[] = [];
  let clueRows: string[] = [];

  for (const line of [...text.split(/\r?\n/u), ""]) {
    const [start = "", ...afterWords] = line.replaceAll(/[|,;\s]/gu, "").split(WORDS_PATTERN);
    const hasWords = afterWords.length > 0;
    const isRow = ROW_PATTERN.test(start);

    if (isRow) {
      rows.push(start);
      clueRows = start === DASHED_ROW ? clueRows : [...clueRows, start];
    }
    if (clueRows.length === GRID_SIZE) {
      return formatCells(clueRows.join(""));
    }

    if (hasWords || !(isRow || /^[-+=]+$/u.test(start))) {
      const grid = readBlock(rows) ?? readTokenGrid(line);

      if (isDefined(grid)) {
        return grid;
      }
      if (hasWords || start !== "") {
        rows = afterWords.slice(-1).filter((cells) => ROW_PATTERN.test(cells));
        clueRows = rows.filter((row) => row !== DASHED_ROW);
      }
    }
  }

  return null;
};

export const parsePuzzleText = (text: string): string | null =>
  readGridLines(text) ?? readTokenGrid(text);
