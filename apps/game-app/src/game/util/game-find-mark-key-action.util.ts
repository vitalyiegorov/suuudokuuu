import { i18n } from "@lingui/core";
import { t } from "@lingui/core/macro";
import { getCellKey } from "@suuudokuuu/generator";

import { emptyFn, isDefined } from "@rnw-community/shared";

import { announce } from "../../@generic/util/announce.util.ts";
import { CellMarksConstant } from "../constant/cell-marks.constant.ts";

import { gameGetCellAccessibilityLabel } from "./game-get-cell-accessibility-label.util.ts";
import { gameMarkCells } from "./game-mark-cells.util.ts";
import { gameSelectMark } from "./game-select-mark.util.ts";
import { gameToggleCellMark } from "./game-toggle-cell-mark.util.ts";
import { gameToggleMarkMode } from "./game-toggle-mark-mode.util.ts";

import type { OnEventFn } from "@rnw-community/shared";
import type { FieldEngine } from "@suuudokuuu/field-core";
import type { CellInterface } from "@suuudokuuu/generator";

const digitPattern = /^[1-9]$/u;
const removeKeyPattern = /^(?:Backspace|Delete)$/u;

const announceCell = (engine: FieldEngine, { x, y }: CellInterface, result: string): void => {
  const content = engine.getSnapshot().cellStates[y]?.[x]?.content;

  if (isDefined(content)) {
    announce(`${i18n._(gameGetCellAccessibilityLabel(content))}, ${result}`);
  }
};

const removeCellMark = (engine: FieldEngine, cell: CellInterface): void => {
  if (isDefined(engine.getSnapshot().cellMarks[getCellKey(cell)])) {
    gameMarkCells(engine, () => engine.removeCellMark(cell));
    announceCell(engine, cell, t`mark removed`);
  }
};

const findCellAction = (engine: FieldEngine, key: string): OnEventFn<void> | null => {
  const { selectedCell } = engine.getSnapshot();
  const isRemoveKey = removeKeyPattern.test(key);

  if (key !== " " && !isRemoveKey) {
    return null;
  }

  if (!isDefined(selectedCell)) {
    return emptyFn;
  }

  return isRemoveKey
    ? () => removeCellMark(engine, selectedCell)
    : () => announceCell(engine, selectedCell, gameToggleCellMark(engine, selectedCell));
};

export const gameFindMarkKeyAction = (engine: FieldEngine, key: string): OnEventFn<void> | null => {
  const { isMarkMode } = engine.getSnapshot();

  if (key.toLowerCase() === "c" || (isMarkMode && key === "Escape")) {
    return () => gameToggleMarkMode(engine);
  }

  if (!isMarkMode) {
    return null;
  }

  const mark = CellMarksConstant[Number(key) - 1];

  if (isDefined(mark)) {
    return () => gameSelectMark(engine, mark);
  }

  return digitPattern.test(key) ? emptyFn : findCellAction(engine, key);
};
