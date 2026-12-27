import { useAtomValue } from "@effect/atom-react/Hooks";
import { CurrentRunService, ReactivityKeyEnum } from "@suuudokuuu/progress";
import * as Effect from "effect/Effect";
import * as Option from "effect/Option";
import * as AsyncResult from "effect/reactivity/AsyncResult";

import { databaseQueryAtom } from "../../storage/util/database-query-atom.util.ts";

import { useCurrentRun } from "./use-current-run.hook.ts";

const elapsedTimeAtom = databaseQueryAtom(
  [ReactivityKeyEnum.RunClock],
  Effect.flatMap(CurrentRunService, (currentRunService) =>
    Effect.map(currentRunService.get, (run) =>
      Option.match(run, { onNone: () => 0, onSome: (currentRun) => currentRun.elapsedTime }),
    ),
  ),
);

export const useElapsedTime = () => {
  const { elapsedTime } = useCurrentRun();

  return AsyncResult.getOrElse(useAtomValue(elapsedTimeAtom), () => elapsedTime);
};
