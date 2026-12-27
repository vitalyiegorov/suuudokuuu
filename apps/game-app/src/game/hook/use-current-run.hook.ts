import { useAtomValue } from "@effect/atom-react/Hooks";
import { initialCurrentRun } from "@suuudokuuu/progress";
import * as AsyncResult from "effect/reactivity/AsyncResult";

import { currentRunAtom } from "../store/current-run-atom.store.ts";

export const useCurrentRun = () =>
  AsyncResult.getOrElse(useAtomValue(currentRunAtom), () => initialCurrentRun);
