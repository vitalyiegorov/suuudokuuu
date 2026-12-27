import { useAtomValue } from "@effect/atom-react/Hooks";
import { DifficultyStatsService, ReactivityKeyEnum } from "@suuudokuuu/progress";
import * as Effect from "effect/Effect";
import * as AsyncResult from "effect/reactivity/AsyncResult";

import { databaseQueryAtom } from "../../storage/util/database-query-atom.util.ts";

const difficultyStatsAtom = databaseQueryAtom(
  [ReactivityKeyEnum.DifficultyStats],
  Effect.flatMap(
    DifficultyStatsService,
    (difficultyStatsService) => difficultyStatsService.findAll,
  ),
);

export const useDifficultyStats = () =>
  AsyncResult.getOrElse(useAtomValue(difficultyStatsAtom), () => []);
