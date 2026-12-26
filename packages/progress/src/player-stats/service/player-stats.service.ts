import * as Context from 'effect/Context';
import * as Effect from 'effect/Effect';
import * as Layer from 'effect/Layer';
import * as SqlClient from 'effect/sql/SqlClient';

import { PlayerStatsRepository } from '../repository/player-stats.repository.ts';

import type { PlayerStatsType } from '../type/player-stats.type.ts';

const mergeDayNumbers = (local: readonly number[], imported: readonly number[]) =>
    [...new Set([...local, ...imported])].sort((first, second) => first - second);

const mergePlayerStats = (local: PlayerStatsType, imported: PlayerStatsType): PlayerStatsType => {
    const techniqueUsageCounts = new Map(Object.entries(local.techniqueUsageCounts));

    for (const [technique, count] of Object.entries(imported.techniqueUsageCounts)) {
        techniqueUsageCounts.set(technique, Math.max(techniqueUsageCounts.get(technique) ?? 0, count));
    }

    return {
        techniqueUsageCounts: Object.fromEntries(techniqueUsageCounts),
        dailyBestStreak: Math.max(local.dailyBestStreak, imported.dailyBestStreak),
        playedDayNumbers: mergeDayNumbers(local.playedDayNumbers, imported.playedDayNumbers),
        dailyCompletedDayNumbers: mergeDayNumbers(local.dailyCompletedDayNumbers, imported.dailyCompletedDayNumbers)
    };
};

export class PlayerStatsService extends Context.Service<PlayerStatsService>()('@suuudokuuu/progress/PlayerStatsService', {
    make: Effect.gen(function* () {
        const sql = yield* SqlClient.SqlClient;
        const playerStatsRepository = yield* PlayerStatsRepository;

        return {
            get: playerStatsRepository.get,
            save: playerStatsRepository.save,
            merge: Effect.fn('PlayerStatsService.merge')(
                function* (imported: PlayerStatsType) {
                    const localPlayerStats = yield* playerStatsRepository.get;

                    yield* playerStatsRepository.save(mergePlayerStats(localPlayerStats, imported));
                },
                sql.withTransaction,
                Effect.orDie
            )
        };
    })
}) {
    static readonly layer = Layer.effect(PlayerStatsService, PlayerStatsService.make).pipe(Layer.provide(PlayerStatsRepository.layer));
}
