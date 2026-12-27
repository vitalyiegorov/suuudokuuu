import { useAtomValue } from "@effect/atom-react/Hooks";
import { initialCurrentRun } from "@suuudokuuu/progress";
import * as AsyncResult from "effect/reactivity/AsyncResult";

import { currentRunAtom } from "../store/current-run-atom.store.ts";

import type { CurrentRunType } from "@suuudokuuu/progress";

export const useCurrentRunValue = <Value extends boolean | number | string>(
  select: (currentRun: CurrentRunType) => Value,
): Value =>
  useAtomValue(currentRunAtom, (result) =>
    select(AsyncResult.getOrElse(result, () => initialCurrentRun)),
  );
