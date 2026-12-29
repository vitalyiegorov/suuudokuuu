import { useAtomValue } from "@effect/atom-react/Hooks";
import * as AsyncResult from "effect/reactivity/AsyncResult";

import { playerStatsAtom } from "../store/player-stats-atom.store.ts";

import type { PlayerStatsType } from "@suuudokuuu/progress";

const emptyPlayerStats: PlayerStatsType = {
  techniqueUsageCounts: {},
  dailyBestStreak: 0,
  playedDayNumbers: [],
  dailyCompletedDayNumbers: [],
};

export const usePlayerStats = () =>
  AsyncResult.getOrElse(useAtomValue(playerStatsAtom), () => emptyPlayerStats);
