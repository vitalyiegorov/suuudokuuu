import { describe, it } from '@effect/vitest';
import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';
import { makeTestSqlLayer } from '@suuudokuuu/test-kit';
import { assert } from 'chai';
import * as Effect from 'effect/Effect';
import * as Layer from 'effect/Layer';

import { PlayerStatsRepository } from '../../src/player-stats/repository/player-stats.repository';

import type { PlayerStatsType } from '../../src/player-stats/type/player-stats.type';

const firstDay = 20_400;
const secondDay = 20_401;
const playerStats: PlayerStatsType = {
    techniqueUsageCounts: { [SolutionTechniqueEnum.NakedSingle]: 14, [SolutionTechniqueEnum.XWing]: 2 },
    dailyBestStreak: 6,
    playedDayNumbers: [firstDay, secondDay],
    dailyCompletedDayNumbers: [secondDay]
};

const RepositoryTestLayer = PlayerStatsRepository.layer.pipe(Layer.provideMerge(makeTestSqlLayer()));

describe('PlayerStatsRepository', () => {
    it.effect('start player stats empty and round-trip them', () =>
        Effect.gen(function* () {
            const playerStatsRepository = yield* PlayerStatsRepository;

            assert.deepStrictEqual(yield* playerStatsRepository.get, {
                techniqueUsageCounts: {},
                dailyBestStreak: 0,
                playedDayNumbers: [],
                dailyCompletedDayNumbers: []
            });

            yield* playerStatsRepository.save(playerStats);

            assert.deepStrictEqual(yield* playerStatsRepository.get, playerStats);
        }).pipe(Effect.provide(RepositoryTestLayer))
    );
});
