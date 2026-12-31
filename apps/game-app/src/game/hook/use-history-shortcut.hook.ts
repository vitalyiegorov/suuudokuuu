import { useIsFocused } from "expo-router";
import { useEffect } from "react";

import { emptyFn } from "@rnw-community/shared";

import { gameGetHistoryControls } from "../util/game-get-history-controls.util.ts";
import { gameIsHistoryShortcut } from "../util/game-is-history-shortcut.util.ts";

import { useCanUseHistory } from "./use-can-use-history.hook.ts";

import type { FieldEngine } from "@suuudokuuu/field-core";

export const useHistoryShortcut = (engine: FieldEngine) => {
  const isFocused = useIsFocused();
  const canUndoMoves = useCanUseHistory();
  const { handleUndo, handleRedo } = gameGetHistoryControls(engine);
  const canUseHistoryControls = isFocused && canUndoMoves;

  useEffect(() => {
    if (!canUseHistoryControls) {
      return emptyFn;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!gameIsHistoryShortcut(event)) {
        return;
      }

      event.preventDefault();

      const applyHistoryStep = event.shiftKey ? handleRedo : handleUndo;

      applyHistoryStep();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [canUseHistoryControls, handleRedo, handleUndo]);
};
