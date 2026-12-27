import { emptyFn } from "@rnw-community/shared";

import { gameGetInputStatePayload } from "./game-get-input-state-payload.util.ts";
import { runCurrentRunCommand } from "./run-current-run-command.util.ts";

import type { FieldEngine } from "@suuudokuuu/field-core";

export const gameToggleAutoCandidates = (engine: FieldEngine): void => {
  engine.toggleShowAutoCandidates();
  void runCurrentRunCommand((currentRunService) =>
    currentRunService.toggleAutoCandidates(gameGetInputStatePayload(engine)),
  ).catch(emptyFn);
};
