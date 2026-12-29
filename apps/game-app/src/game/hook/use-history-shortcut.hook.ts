import { useIsFocused } from "expo-router";
import { useEffect } from "react";

import { emptyFn } from "@rnw-community/shared";

import { gameGetHistoryControls } from "../util/game-get-history-controls.util.ts";

import { useCurrentRunValue } from "./use-current-run-value.hook.ts";

import type { FieldEngine } from "@suuudokuuu/field-core";

const isHistoryShortcut = (event: KeyboardEvent): boolean =>
  event.code === "KeyZ" && (event.metaKey || event.ctrlKey);

export const useHistoryShortcut = (engine: FieldEngine) => {
  const isFocused = useIsFocused();
  const canUndoMoves = useCurrentRunValue(
    ({ isChallengeRun, maxMistakes }) => !isChallengeRun && maxMistakes !== 0,
  );
  const { handleUndo, handleRedo } = gameGetHistoryControls(engine);
  const canUseHistoryControls = isFocused && canUndoMoves;

  useEffect(() => {
    if (!canUseHistoryControls) {
      return emptyFn;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isHistoryShortcut(event)) {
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
