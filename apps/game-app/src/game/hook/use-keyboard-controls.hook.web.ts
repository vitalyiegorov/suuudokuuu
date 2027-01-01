import { useIsFocused } from "expo-router";
import { use, useEffect } from "react";

import { emptyFn, isDefined } from "@rnw-community/shared";

import { ArrowKeysConstant } from "../constant/arrow-keys.constant.ts";
import { GameContext } from "../context/game.context.ts";

import { useHistoryShortcut } from "./use-history-shortcut.hook.ts";
import { useKeyActions } from "./use-key-actions.hook.ts";

import type { OnEventFn } from "@rnw-community/shared";
import type { FieldEngine } from "@suuudokuuu/field-core";
import type { CellInterface } from "@suuudokuuu/generator";

const CONTROL_SELECTOR = 'a,button,[role="button"],[role="switch"],[role="togglebutton"]';
const PRESS_KEYS = new Set([" ", "Enter"]);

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

export const useKeyboardControls = (
  onSelectCell: OnEventFn<CellInterface | undefined>,
  onSelectValue: OnEventFn<number>,
  onExit: OnEventFn<void>,
) => {
  const { engine } = use(GameContext);
  const isFocused = useIsFocused();
  const findKeyAction = useKeyActions(onSelectCell, onSelectValue, onExit);

  useHistoryShortcut(engine);

  useEffect(() => {
    if (!isFocused) {
      return emptyFn;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isIgnoredKeyDown(event) || engine.getSnapshot().isWon) {
        return;
      }

      const keyAction = findFocusedControlAction(event) ?? findKeyAction(event);

      if (!isDefined(keyAction)) {
        return;
      }

      const isArrowKey = ArrowKeysConstant.has(event.key);

      event.preventDefault();

      if (!event.repeat || isArrowKey) {
        keyAction();
      }

      if (isArrowKey) {
        focusSelectedCell(engine);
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
  }, [isFocused, engine, findKeyAction]);
};
