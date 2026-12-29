import { emptyFn } from "@rnw-community/shared";

import { gameGetInputStatePayload } from "./game-get-input-state-payload.util.ts";
import { gameLeaveMarkPad } from "./game-leave-mark-pad.util.ts";
import { runCurrentRunCommand } from "./run-current-run-command.util.ts";

import type { FieldEngine } from "@suuudokuuu/field-core";

export const gameToggleInputMode = (engine: FieldEngine): void => {
  gameLeaveMarkPad();
  engine.toggleInputMode();
  void runCurrentRunCommand((currentRunService) =>
    currentRunService.toggleInputMode(gameGetInputStatePayload(engine)),
  ).catch(emptyFn);
};
