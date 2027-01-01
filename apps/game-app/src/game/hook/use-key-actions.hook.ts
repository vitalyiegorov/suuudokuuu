import { getFieldCell } from "@suuudokuuu/generator";
import { use } from "react";

import { emptyFn, isDefined } from "@rnw-community/shared";

import { ArrowKeysConstant } from "../constant/arrow-keys.constant.ts";
import { GameContext } from "../context/game.context.ts";
import { gameFindMarkKeyAction } from "../util/game-find-mark-key-action.util.ts";
import { gameToggleAutoCandidates } from "../util/game-toggle-auto-candidates.util.ts";
import { gameToggleCellCandidate } from "../util/game-toggle-cell-candidate.util.ts";
import { gameToggleInputMode } from "../util/game-toggle-input-mode.util.ts";

import { useCanMarkCells } from "./use-can-mark-cells.hook.ts";
import { useCanUseHint } from "./use-can-use-hint.hook.ts";
import { useCurrentRunValue } from "./use-current-run-value.hook.ts";
import { useGamePause } from "./use-game-pause.hook.ts";
import { useHintSearch } from "./use-hint-search.hook.ts";

import type { OnEventFn } from "@rnw-community/shared";
import type { FieldEngine } from "@suuudokuuu/field-core";
import type { CellInterface, Sudoku } from "@suuudokuuu/generator";
import type { KeyStrokeInterface } from "../interface/key-stroke.interface.ts";

const DIGIT_CODE_PATTERN = /^(?:Digit|Numpad)([1-9])$/u;

const findMarkAction = (
  engine: FieldEngine,
  { code, key, shiftKey }: KeyStrokeInterface,
): OnEventFn<void> | null => {
  if (shiftKey || isDefined(engine.getSnapshot().stepScript)) {
    return null;
  }

  return gameFindMarkKeyAction(
    engine,
    code === "KeyC" ? "c" : (DIGIT_CODE_PATTERN.exec(code)?.[1] ?? key),
  );
};

const findDigitAction = (
  engine: FieldEngine,
  { code, shiftKey }: KeyStrokeInterface,
  onSelectValue: OnEventFn<number>,
): OnEventFn<void> | null => {
  const digitMatch = DIGIT_CODE_PATTERN.exec(code);
  const { selectedCell } = engine.getSnapshot();

  if (!isDefined(digitMatch) || !isDefined(selectedCell)) {
    return null;
  }

  const value = Number(digitMatch[1]);

  if (!shiftKey) {
    return () => onSelectValue(value);
  }

  return engine.Sudoku.isBlankCell(selectedCell)
    ? () => gameToggleCellCandidate(engine, { ...selectedCell, value })
    : emptyFn;
};

const gameGetArrowTargetCell = (
  sudoku: Sudoku,
  currentCell: CellInterface,
  key: string,
): CellInterface | undefined => {
  if (key === "ArrowUp") {
    return sudoku.getCellUp(currentCell);
  }
  if (key === "ArrowDown") {
    return sudoku.getCellDown(currentCell);
  }
  if (key === "ArrowLeft") {
    return sudoku.getCellLeft(currentCell);
  }

  return sudoku.getCellRight(currentCell);
};

export const useKeyActions = (
  onSelectCell: OnEventFn<CellInterface | undefined>,
  onSelectValue: OnEventFn<number>,
  onExit: OnEventFn<void>,
) => {
  const { engine } = use(GameContext);
  const canToggleAutoCandidates = useCurrentRunValue(({ maxMistakes }) => maxMistakes > 0);
  const canMarkCells = useCanMarkCells();
  const canUseHint = useCanUseHint();
  const handlePause = useGamePause();
  const { searchHint } = useHintSearch();

  const findCommandAction = ({ code }: KeyStrokeInterface): OnEventFn<void> | null => {
    if (code === "KeyP") {
      return handlePause;
    }

    if (isDefined(engine.getSnapshot().stepScript)) {
      return null;
    }

    if (code === "KeyH") {
      return canUseHint ? () => searchHint() : emptyFn;
    }

    if (code === "KeyA") {
      return canToggleAutoCandidates ? () => gameToggleAutoCandidates(engine) : emptyFn;
    }

    return null;
  };

  const findBoardAction = (stroke: KeyStrokeInterface): OnEventFn<void> | null => {
    const { code, key } = stroke;
    const { isMarkMode, selectedCell, stepScript } = engine.getSnapshot();

    if (isDefined(stepScript)) {
      return key === "Escape" ? () => engine.stopStepScript() : null;
    }

    if (ArrowKeysConstant.has(key)) {
      const currentCell = selectedCell ?? getFieldCell(engine.Sudoku.Field, { x: 0, y: 0 });

      return () => onSelectCell(gameGetArrowTargetCell(engine.Sudoku, currentCell, key));
    }

    if (key === " " || code === "KeyN") {
      return isDefined(selectedCell) || isMarkMode ? () => gameToggleInputMode(engine) : emptyFn;
    }

    if (key === "Escape") {
      return onExit;
    }

    return findDigitAction(engine, stroke, onSelectValue);
  };

  return (stroke: KeyStrokeInterface): OnEventFn<void> | null => {
    if (engine.getSnapshot().isWon) {
      return null;
    }

    return (
      (canMarkCells ? findMarkAction(engine, stroke) : null) ??
      findCommandAction(stroke) ??
      findBoardAction(stroke)
    );
  };
};
