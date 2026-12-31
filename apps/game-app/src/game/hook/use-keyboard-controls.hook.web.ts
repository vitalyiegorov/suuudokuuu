import { getFieldCell } from "@suuudokuuu/generator";
import { useIsFocused } from "expo-router";
import { use, useEffect } from "react";

import { emptyFn, isDefined } from "@rnw-community/shared";

import { GameContext } from "../context/game.context.ts";
import { gameFindMarkKeyAction } from "../util/game-find-mark-key-action.util.ts";
import { gameToggleAutoCandidates } from "../util/game-toggle-auto-candidates.util.ts";
import { gameToggleCellCandidate } from "../util/game-toggle-cell-candidate.util.ts";
import { gameToggleInputMode } from "../util/game-toggle-input-mode.util.ts";

import { useCanMarkCells } from "./use-can-mark-cells.hook.ts";
import { useCommandShortcuts } from "./use-command-shortcuts.hook.ts";
import { useCurrentRunValue } from "./use-current-run-value.hook.ts";
import { useHistoryShortcut } from "./use-history-shortcut.hook.ts";

import type { OnEventFn } from "@rnw-community/shared";
import type { FieldEngine } from "@suuudokuuu/field-core";
import type { CellInterface, Sudoku } from "@suuudokuuu/generator";

const ARROW_KEYS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);
const CONTROL_SELECTOR = 'a,button,[role="button"],[role="switch"],[role="togglebutton"]';
const PRESS_KEYS = new Set([" ", "Enter"]);
const DIGIT_CODE_PATTERN = /^(?:Digit|Numpad)([1-9])$/u;
const LETTER_CODE_PATTERN = /^Key([A-Z])$/u;

const isEditableTarget = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);

const isIgnoredKeyDown = (event: KeyboardEvent): boolean =>
  event.ctrlKey || event.metaKey || event.altKey || isEditableTarget(event.target);

const isBoardCellTarget = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement && isDefined(target.closest('[role="grid"]'));

const findFocusedControlAction = ({ key, target }: KeyboardEvent): OnEventFn<void> | null => {
  if (key !== " " || !(target instanceof HTMLElement) || isBoardCellTarget(target)) {
    return null;
  }

  const control = target.closest<HTMLElement>(CONTROL_SELECTOR);

  return isDefined(control) ? () => control.click() : null;
};

const focusSelectedCell = (engine: FieldEngine): void => {
  const { selectedCell } = engine.getSnapshot();

  if (isDefined(selectedCell)) {
    document
      .querySelector<HTMLElement>(
        `[data-testid="CellSelectors.Cell.${selectedCell.y}-${selectedCell.x}"]`,
      )
      ?.focus({ preventScroll: true });
  }
};

const findMarkAction = (
  engine: FieldEngine,
  { code, key, shiftKey }: KeyboardEvent,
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
  { code, shiftKey }: KeyboardEvent,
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

const selectArrowTarget = (
  engine: FieldEngine,
  key: string,
  onSelectCell: OnEventFn<CellInterface | undefined>,
): void => {
  onSelectCell(
    gameGetArrowTargetCell(
      engine.Sudoku,
      engine.getSnapshot().selectedCell ?? getFieldCell(engine.Sudoku.Field, { x: 0, y: 0 }),
      key,
    ),
  );
  focusSelectedCell(engine);
};

export const useKeyboardControls = (
  onSelectCell: OnEventFn<CellInterface | undefined>,
  onSelectValue: OnEventFn<number>,
  onExit: OnEventFn<void>,
) => {
  const { engine } = use(GameContext);
  const isFocused = useIsFocused();
  const canToggleAutoCandidates = useCurrentRunValue(({ maxMistakes }) => maxMistakes > 0);

  const canMarkCells = useCanMarkCells();
  const findCommandAction = useCommandShortcuts();

  useHistoryShortcut(engine);

  useEffect(() => {
    if (!isFocused) {
      return emptyFn;
    }

    const findKeyAction = (event: KeyboardEvent): OnEventFn<void> | null => {
      const { key, code } = event;
      const { isMarkMode, selectedCell, stepScript } = engine.getSnapshot();

      if (isDefined(stepScript)) {
        return key === "Escape" ? () => engine.stopStepScript() : null;
      }

      if (ARROW_KEYS.has(key)) {
        return () => selectArrowTarget(engine, key, onSelectCell);
      }

      if (key === " " || code === "KeyN") {
        return isDefined(selectedCell) || isMarkMode ? () => gameToggleInputMode(engine) : emptyFn;
      }

      if (code === "KeyA") {
        return canToggleAutoCandidates ? () => gameToggleAutoCandidates(engine) : emptyFn;
      }

      if (key === "Escape") {
        return onExit;
      }

      return findDigitAction(engine, event, onSelectValue);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isIgnoredKeyDown(event) || engine.getSnapshot().isWon) {
        return;
      }

      const markAction = canMarkCells ? findMarkAction(engine, event) : null;
      const keyAction =
        findFocusedControlAction(event) ??
        markAction ??
        findCommandAction(LETTER_CODE_PATTERN.exec(event.code)?.[1]?.toLowerCase() ?? "") ??
        findKeyAction(event);

      if (isDefined(keyAction)) {
        event.preventDefault();

        if (!event.repeat || ARROW_KEYS.has(event.key)) {
          keyAction();
        }
      }
    };

    const handlePressKey = (event: KeyboardEvent) => {
      if (isIgnoredKeyDown(event) || !PRESS_KEYS.has(event.key)) {
        return;
      }

      if (event.repeat || (event.key === " " && isBoardCellTarget(event.target))) {
        event.preventDefault();
        event.stopPropagation();
        handleKeyDown(event);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keydown", handlePressKey, true);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keydown", handlePressKey, true);
    };
  }, [
    isFocused,
    onSelectCell,
    onSelectValue,
    engine,
    onExit,
    canToggleAutoCandidates,
    canMarkCells,
    findCommandAction,
  ]);
};
