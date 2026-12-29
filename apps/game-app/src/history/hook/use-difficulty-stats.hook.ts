import { useAtomValue } from "@effect/atom-react/Hooks";
import * as AsyncResult from "effect/reactivity/AsyncResult";

import { difficultyStatsAtom } from "../store/difficulty-stats-atom.store.ts";

export const useDifficultyStats = () =>
  AsyncResult.getOrElse(useAtomValue(difficultyStatsAtom), () => []);
