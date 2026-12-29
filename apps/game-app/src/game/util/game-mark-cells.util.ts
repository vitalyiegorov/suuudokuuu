import { emptyFn } from "@rnw-community/shared";

import { runCurrentRunCommand } from "./run-current-run-command.util.ts";

import type { OnEventFn } from "@rnw-community/shared";
import type { FieldEngine } from "@suuudokuuu/field-core";

export const gameMarkCells = (engine: FieldEngine, applyMarks: OnEventFn<void>): void => {
  applyMarks();
  void runCurrentRunCommand((currentRunService) =>
    currentRunService.markCells(engine.serialize().cellMarks),
  ).catch(emptyFn);
};
