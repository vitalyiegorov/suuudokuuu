import { useIsFocused } from "expo-router";
import { useEffect } from "react";

import { emptyFn } from "@rnw-community/shared";

import { gameGetHistoryControls } from "../util/game-get-history-controls.util.ts";

import { useCanUseHistory } from "./use-can-use-history.hook.ts";

import type { FieldEngine } from "@suuudokuuu/field-core";

const LATIN_LETTER_PATTERN = /^[a-z]$/iu;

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
      const isUndoKey = LATIN_LETTER_PATTERN.test(event.key)
        ? event.key.toLowerCase() === "z"
        : event.code === "KeyZ";

      if (!isUndoKey || !(event.metaKey || event.ctrlKey)) {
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
