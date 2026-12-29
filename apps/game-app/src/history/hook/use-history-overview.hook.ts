import { useAtomValue } from "@effect/atom-react/Hooks";
import * as AsyncResult from "effect/reactivity/AsyncResult";

import { completedGamesAtom } from "../store/completed-games-atom.store.ts";
import { difficultyStatsAtom } from "../store/difficulty-stats-atom.store.ts";
import { playerStatsAtom } from "../store/player-stats-atom.store.ts";

export const useHistoryOverview = () => {
  const completedGames = useAtomValue(completedGamesAtom);
  const difficultyStats = useAtomValue(difficultyStatsAtom);
  const playerStats = useAtomValue(playerStatsAtom);

  return AsyncResult.getOrElse(
    AsyncResult.all({ completedGames, difficultyStats, playerStats }),
    () => null,
  );
};
