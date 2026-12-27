import { useAtomValue } from "@effect/atom-react/Hooks";
import { CompletedGameService, ReactivityKeyEnum } from "@suuudokuuu/progress";
import * as Effect from "effect/Effect";
import * as AsyncResult from "effect/reactivity/AsyncResult";

import { databaseQueryAtom } from "../../storage/util/database-query-atom.util.ts";

const dailyResultsAtom = databaseQueryAtom(
  [ReactivityKeyEnum.CompletedGames],
  Effect.flatMap(
    CompletedGameService,
    (completedGameService) => completedGameService.findDailyResults,
  ),
);

export const useDailyResults = () =>
  AsyncResult.getOrElse(useAtomValue(dailyResultsAtom), () => []);
