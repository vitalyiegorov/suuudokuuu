import { msg } from "@lingui/core/macro";
import { defaultSudokuConfig } from "@suuudokuuu/generator";

import { isNotEmptyArray } from "@rnw-community/shared";

import { formatCellLabel } from "./format-cell-label.util.ts";

import type { I18n } from "@lingui/core";
import type { FieldGameLabelsInterface } from "@suuudokuuu/field-dom";

const BLANK_CELL_VALUE = defaultSudokuConfig.blankCellValue;

export const buildFieldLabels = (i18n: I18n): FieldGameLabelsInterface => ({
  board: {
    board: i18n._(msg`Interactive Sudoku board`),
    cell: (cell, { candidates }) => {
      const cellLabel = formatCellLabel(cell);

      if (cell.value !== BLANK_CELL_VALUE) {
        return `${cellLabel}, ${cell.value}`;
      }

      const digits = candidates.join(", ");

      return isNotEmptyArray(candidates)
        ? i18n._(msg`${cellLabel}, notes ${digits}`)
        : i18n._(msg`${cellLabel}, empty`);
    },
  },
  numberPad: {
    numberPad: i18n._(msg`Number pad`),
    digit: (value, remaining) => i18n._(msg`Enter ${value}, ${remaining} still missing`),
    candidateMode: i18n._(msg`Notes`),
    erase: i18n._(msg`Erase`),
    undo: i18n._(msg`Undo`),
    redo: i18n._(msg`Redo`),
  },
  stepPlayer: {
    stepPlayer: i18n._(msg`Technique walkthrough`),
    previousStep: i18n._(msg`Previous step`),
    nextStep: i18n._(msg`Next step`),
    applySteps: i18n._(msg`Apply to the board`),
    stepProgress: (step, stepCount) => i18n._(msg`Step ${step} of ${stepCount}`),
  },
});
