import { useAtomValue } from '@effect/atom-react/Hooks';
import { PlayerStatsService, ReactivityKeyEnum } from '@suuudokuuu/progress';
import * as Effect from 'effect/Effect';
import * as AsyncResult from 'effect/reactivity/AsyncResult';

import { databaseQueryAtom } from '../../@generic/utils/database-query-atom.util.ts';

import type { PlayerStatsType } from '@suuudokuuu/progress';

const emptyPlayerStats: PlayerStatsType = {
    techniqueUsageCounts: {},
    dailyBestStreak: 0,
    playedDayNumbers: [],
    dailyCompletedDayNumbers: []
};

const playerStatsAtom = databaseQueryAtom(
    [ReactivityKeyEnum.PlayerStats],
    Effect.flatMap(PlayerStatsService, playerStatsService => playerStatsService.get)
);

export const usePlayerStats = () => AsyncResult.getOrElse(useAtomValue(playerStatsAtom), () => emptyPlayerStats);
