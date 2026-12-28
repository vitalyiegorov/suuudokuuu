import { isDefined, isNotEmptyString } from "@rnw-community/shared";

import { GRID_CELL_COUNT } from "../../@generic/constant/grid-cell-count.constant.ts";
import { GRID_EMPTY_CELL } from "../../@generic/constant/grid-empty-cell.constant.ts";
import { GRID_SIZE } from "../../@generic/constant/grid-size.constant.ts";

const DASHED_ROW = "-".repeat(GRID_SIZE);
const SEPARATED_ROW_COUNT = 11;
const ROW_PATTERN = /^(?:\d{9}|[1-9.]{9}|[1-9*]{9}|[1-9_]{9}|[1-9-]{9})$/u;
const GRID_PATTERN = /^[\d.*_-]{81}$/u;
const WORDS_PATTERN = /\p{L}+(?:[^\p{L}:]*:)?/u;
const TOKEN_DELIMITER_PATTERN = /[\s?&#=/,;|()[\]{}"'`]+/gu;

const formatCells = (cells: string): string => cells.replaceAll(/[0*_-]/gu, GRID_EMPTY_CELL);

const readTokenCells = (token: string): string | null => {
  const cells =
    /^(?=[-+]*\+)[-+]+$/u.test(token) || /^-{10,80}$/u.test(token) ? "" : token.replaceAll("+", "");

  return /^[\d.*_-]*$/u.test(cells) ? formatCells(cells) : null;
};

const readCellGroups = function* (text: string): Generator<string | null> {
  let startIndex = 0;

  for (const delimiter of text.matchAll(TOKEN_DELIMITER_PATTERN)) {
    yield readTokenCells(text.slice(startIndex, delimiter.index));
    startIndex = delimiter.index + delimiter[0].length;
  }

  yield readTokenCells(text.slice(startIndex));
  yield null;
};

const readTokenGrid = (text: string): string | null => {
  let run = "";
  let groupLength = 0;

  for (const cells of readCellGroups(text)) {
    if (cells !== "") {
      if (cells?.length !== groupLength) {
        if (GRID_CELL_COUNT % groupLength === 0 && run.length % GRID_CELL_COUNT === 0) {
          return run.slice(0, GRID_CELL_COUNT);
        }
        run = "";
        groupLength = cells?.length ?? 0;
      }
      run += cells ?? "";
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

const readLineCells = (text: string): string => {
  const groups = text.split(/[^\d.*_+-]+/u).filter(isNotEmptyString);

  return groups.join(groups.every(({ length }) => length === groups[0]?.length) ? "" : " ");
};

const readGridLines = (text: string): string | null => {
  let rows: string[] = [];
  let clueRows: string[] = [];
  let hasTitleRow = false;
  const lines = [...text.split(/\r?\n/u), "end"];

  for (const [index, line] of lines.entries()) {
    const [start = "", ...afterWords] = line.split(WORDS_PATTERN).map(readLineCells);
    const hasWords = afterWords.length > 0;
    const isRow = ROW_PATTERN.test(start);
    const isRowGap = line.trim() === "" && lines[index - 2]?.trim() === "";

    if (isRow) {
      rows.push(start);
      clueRows = start === DASHED_ROW ? clueRows : [...clueRows, start];
    }
    if (clueRows.length === GRID_SIZE) {
      if (!hasTitleRow || !ROW_PATTERN.test(readLineCells(lines[index + 1] ?? ""))) {
        return formatCells(clueRows.join(""));
      }
      clueRows = clueRows.slice(1);
      hasTitleRow = false;
    }

    if (hasWords || !(isRow || isRowGap || /^[-+ ]+$/u.test(start))) {
      const grid = readBlock(rows) ?? readTokenGrid(line);

      if (isDefined(grid)) {
        return grid;
      }
      if (hasWords || start !== "") {
        rows = afterWords.slice(-1).filter((cells) => ROW_PATTERN.test(cells));
        clueRows = rows.filter((row) => row !== DASHED_ROW);
        hasTitleRow = rows.some((row) => /^[\d-]+$/u.test(row));
      }
    }
  }

  return null;
};

export const parsePuzzleText = (text: string): string | null => {
  const decodedText = text.replaceAll(/%[\dA-F]{2}/giu, (encoded) =>
    String.fromCharCode(Number(`0x${encoded.slice(1)}`)),
  );

  const unspacedText = decodedText.replaceAll(/\s/gu, "");

  return GRID_PATTERN.test(unspacedText)
    ? formatCells(unspacedText)
    : (readGridLines(decodedText) ?? readTokenGrid(decodedText));
};
