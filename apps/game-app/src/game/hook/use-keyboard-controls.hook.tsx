import { getFieldCell } from "@suuudokuuu/generator";
import { useIsFocused } from "expo-router";
import { use, useRef } from "react";

import { isDefined } from "@rnw-community/shared";

import { KeyboardInput } from "../component/keyboard-input.component.tsx";
import { GameContext } from "../context/game.context.ts";
import { gameFindMarkKeyAction } from "../util/game-find-mark-key-action.util.ts";
import { gameGetHistoryControls } from "../util/game-get-history-controls.util.ts";
import { gameIsHistoryShortcut } from "../util/game-is-history-shortcut.util.ts";
import { gameToggleInputMode } from "../util/game-toggle-input-mode.util.ts";

import { useCanMarkCells } from "./use-can-mark-cells.hook.ts";
import { useCanUseHistory } from "./use-can-use-history.hook.ts";
import { useCommandShortcuts } from "./use-command-shortcuts.hook.ts";

import type { OnEventFn } from "@rnw-community/shared";
import type { CellInterface, Sudoku } from "@suuudokuuu/generator";
import type { KeyDownEvent, NativeSyntheticEvent } from "react-native";

const ArrowKeysConstant = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

const getNextCellForArrowKey = (
  key: string,
  sudoku: Sudoku,
  selectedCell: CellInterface | undefined,
): CellInterface | undefined => {
  const currentCell = selectedCell ?? getFieldCell(sudoku.Field, { x: 0, y: 0 });
  const lastIndex = sudoku.Config.fieldSize - 1;

  const cellByArrowKey: Record<string, CellInterface | undefined> = {
    ArrowUp:
      currentCell.y > 0
        ? sudoku.getCellUp(currentCell)
        : getFieldCell(sudoku.Field, { x: currentCell.x, y: lastIndex }),
    ArrowDown:
      currentCell.y < lastIndex
        ? sudoku.getCellDown(currentCell)
        : getFieldCell(sudoku.Field, { x: currentCell.x, y: 0 }),
    ArrowLeft:
      currentCell.x > 0
        ? sudoku.getCellLeft(currentCell)
        : getFieldCell(sudoku.Field, { x: lastIndex, y: currentCell.y }),
    ArrowRight:
      currentCell.x < lastIndex
        ? sudoku.getCellRight(currentCell)
        : getFieldCell(sudoku.Field, { x: 0, y: currentCell.y }),
  };

  return cellByArrowKey[key];
};

export const useKeyboardControls = (
  onSelectCell: OnEventFn<CellInterface | undefined>,
  onSelectValue: OnEventFn<number>,
  onExit: OnEventFn<void>,
) => {
  const { engine } = use(GameContext);
  const isFocused = useIsFocused();
  const canMarkCells = useCanMarkCells();
  const canUseHistory = useCanUseHistory();
  const findCommandAction = useCommandShortcuts();
  const isKeyRepeatRef = useRef(false);
  const handleBoardKey = (key: string) => {
    const { isWon, selectedCell, stepScript } = engine.getSnapshot();

    if (isWon) {
      return;
    }

    if (isDefined(stepScript)) {
      if (key === "Escape") {
        engine.stopStepScript();
      }

      return;
    }

    const markKeyAction = canMarkCells ? gameFindMarkKeyAction(engine, key) : null;

    if (isDefined(markKeyAction)) {
      markKeyAction();
    } else if (ArrowKeysConstant.has(key)) {
      onSelectCell(getNextCellForArrowKey(key, engine.Sudoku, selectedCell));
    } else if (key === "Escape") {
      onExit();
    } else if (isDefined(selectedCell) && key === " ") {
      gameToggleInputMode(engine);
    } else if (isDefined(selectedCell) && /^[1-9]$/u.test(key)) {
      onSelectValue(Number(key));
    }
  };

  const handleKeyPress = ({
    nativeEvent: { key },
  }: NativeSyntheticEvent<{ readonly key: string }>) => {
    if (!isFocused) {
      return;
    }

    const commandAction = engine.getSnapshot().isWon ? null : findCommandAction(key.toLowerCase());

    if (!isDefined(commandAction)) {
      handleBoardKey(key);
    } else if (!isKeyRepeatRef.current) {
      commandAction();
    }
  };
  const handleKeyDown = ({ nativeEvent }: KeyDownEvent) => {
    if (!isFocused) {
      return;
    }

    isKeyRepeatRef.current = nativeEvent.repeat === true;

    if (canUseHistory && gameIsHistoryShortcut(nativeEvent)) {
      const { handleUndo, handleRedo } = gameGetHistoryControls(engine);
      const applyHistoryStep = nativeEvent.shiftKey ? handleRedo : handleUndo;

      applyHistoryStep();
    }
  };

  return <KeyboardInput onKeyDown={handleKeyDown} onKeyPress={handleKeyPress} />;
};
