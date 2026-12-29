import { emptyFn, isDefined } from "@rnw-community/shared";

import { gameGetFieldStatePayload } from "./game-get-field-state-payload.util.ts";
import { runCurrentRunCommand } from "./run-current-run-command.util.ts";

import type { FieldEngine } from "@suuudokuuu/field-core";

export const gameGetHistoryControls = (engine: FieldEngine) => {
  const canMoveThroughHistory = () => {
    const { isWon, stepScript } = engine.getSnapshot();

    return !isWon && !isDefined(stepScript);
  };

  const handleUndo = () => {
    if (canMoveThroughHistory() && engine.undo()) {
      void runCurrentRunCommand((currentRunService) =>
        currentRunService.undo(gameGetFieldStatePayload(engine)),
      ).catch(emptyFn);
    }
  };

  const handleRedo = () => {
    if (canMoveThroughHistory() && engine.redo()) {
      void runCurrentRunCommand((currentRunService) =>
        currentRunService.redo(gameGetFieldStatePayload(engine)),
      ).catch(emptyFn);
    }
  };

  return { handleUndo, handleRedo };
};
