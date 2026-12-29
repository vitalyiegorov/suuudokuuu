import { FieldEngine } from "@suuudokuuu/field-core";
import { DifficultyEnum } from "@suuudokuuu/generator";
import { createContext } from "react";

import { emptyFn } from "@rnw-community/shared";

import { GameEmptySudokuOptionsConstant } from "../constant/game-empty-sudoku-options.constant.ts";

import type { GameContextValueInterface } from "../interface/game-context-value.interface.ts";

export const GameContext = createContext<GameContextValueInterface>({
  create: emptyFn,
  createDaily: emptyFn,
  createFromImport: emptyFn,
  createFromSettings: emptyFn,
  createFromState: emptyFn,
  engine: new FieldEngine({ ...GameEmptySudokuOptionsConstant, difficulty: DifficultyEnum.Newbie }),
  isCreatingGame: false,
  openStoredGame: emptyFn,
});
