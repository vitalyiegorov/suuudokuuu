import { DifficultyStatsService, ReactivityKeyEnum } from "@suuudokuuu/progress";
import * as Effect from "effect/Effect";

import { databaseQueryAtom } from "../../storage/util/database-query-atom.util.ts";

export const difficultyStatsAtom = databaseQueryAtom(
  [ReactivityKeyEnum.DifficultyStats],
  Effect.flatMap(
    DifficultyStatsService,
    (difficultyStatsService) => difficultyStatsService.findAll,
  ),
);
