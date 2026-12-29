import { i18n } from "@lingui/core";
import { t } from "@lingui/core/macro";
import { getCellKey } from "@suuudokuuu/generator";

import { isDefined } from "@rnw-community/shared";

import { CellMarkLabelsConstant } from "../constant/cell-mark-labels.constant.ts";

import { gameMarkCells } from "./game-mark-cells.util.ts";

import type { FieldEngine } from "@suuudokuuu/field-core";
import type { CellInterface } from "@suuudokuuu/generator";

export const gameToggleCellMark = (engine: FieldEngine, cell: CellInterface): string => {
  gameMarkCells(engine, () => engine.toggleCellMark(cell));

  const mark = engine.getSnapshot().cellMarks[getCellKey(cell)];

  return isDefined(mark) ? i18n._(CellMarkLabelsConstant[mark]) : t`mark removed`;
};
