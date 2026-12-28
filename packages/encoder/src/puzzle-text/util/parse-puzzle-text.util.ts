import { isDefined, isNotEmptyString } from "@rnw-community/shared";

import { GRID_CELL_COUNT } from "../../@generic/constant/grid-cell-count.constant.ts";
import { GRID_EMPTY_CELL } from "../../@generic/constant/grid-empty-cell.constant.ts";
import { GRID_SIZE } from "../../@generic/constant/grid-size.constant.ts";

const DASHED_ROW = "-".repeat(GRID_SIZE);
const TOKEN_DELIMITER_PATTERN = /[\s?&#=/,;()[\]{}"'`]+/gu;

const formatCells = (cells: string): string => cells.replaceAll(/[0*_-]/gu, GRID_EMPTY_CELL);

const readGridLines = (text: string): string | null => {
  let rows: string[] = [];

  for (const { 0: line } of text.matchAll(/[^\r\n]+/gu)) {
    const cells = line.replaceAll(/[|,;\s]/gu, "");
    const isCellLine = /^[\d.*_-]+$/u.test(cells);

    if (isCellLine && cells.length === GRID_CELL_COUNT) {
      return formatCells(cells);
    }

    if (isCellLine && cells.length === GRID_SIZE) {
      rows.push(cells);
      const gridRows =
        rows[3] === DASHED_ROW && rows[7] === DASHED_ROW
          ? rows.filter((row) => row !== DASHED_ROW)
          : rows;

      if (gridRows.length === GRID_SIZE) {
        return formatCells(gridRows.join(""));
      }
    } else if (!/^[-+=]*$/u.test(cells)) {
      rows = [];
    }
  }

  return null;
};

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

export const parsePuzzleText = (text: string): string | null =>
  readGridLines(text) ?? readTokenGrid(text);
