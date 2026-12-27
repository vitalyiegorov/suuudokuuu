import { useAtomValue } from "@effect/atom-react/Hooks";
import * as AsyncResult from "effect/reactivity/AsyncResult";

import { completedGamesAtom } from "../store/completed-games-atom.store.ts";

export const useCompletedGames = () =>
  AsyncResult.getOrElse(useAtomValue(completedGamesAtom), () => []);
