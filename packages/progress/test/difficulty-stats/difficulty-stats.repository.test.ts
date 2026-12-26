import { expect } from 'bun:test';

import { describe, it } from '@effect/vitest';
import { DifficultyEnum } from '@suuudokuuu/generator';
import { makeTestSqlLayer } from '@suuudokuuu/test-kit';
import * as Effect from 'effect/Effect';
import * as Layer from 'effect/Layer';
import * as SqlClient from 'effect/sql/SqlClient';

import { DifficultyStatsRepository } from '../../src/difficulty-stats/repository/difficulty-stats.repository.ts';

const hardStats = {
    difficulty: DifficultyEnum.Hard,
    gamesCompleted: 12,
    gamesWon: 9,
    gamesWonWithoutMistakes: 4,
    gamesLost: 3,
    bestScore: 4200,
    bestRating: 4.4,
    isBestRatingCeiling: true,
    bestTime: 310,
    averageTime: 455.5,
    hardcoreWon: 2,
    challengesWon: 1,
    challengesLost: 1
};

const RepositoryTestLayer = DifficultyStatsRepository.layer.pipe(Layer.provideMerge(makeTestSqlLayer()));

describe('DifficultyStatsRepository', () => {
    it.effect('restores empty stats when a difficulty row is missing', () =>
        Effect.gen(function* () {
            const difficultyStatsRepository = yield* DifficultyStatsRepository;
            const sql = yield* SqlClient.SqlClient;

            yield* sql`DELETE FROM difficulty_stats WHERE difficulty = ${DifficultyEnum.Easy}`;

            const stats = yield* difficultyStatsRepository.findByDifficulty(DifficultyEnum.Easy);
            expect(stats.difficulty).toBe(DifficultyEnum.Easy);
            expect(stats.gamesCompleted).toBe(0);
            expect(stats.bestScore).toBe(0);
            expect((yield* difficultyStatsRepository.findAll).length).toBe(Object.values(DifficultyEnum).length - 1);
        }).pipe(Effect.provide(RepositoryTestLayer))
    );

    it.effect('seed empty stats for every difficulty and overwrite them per difficulty', () =>
        Effect.gen(function* () {
            const difficultyStatsRepository = yield* DifficultyStatsRepository;

            yield* difficultyStatsRepository.save(hardStats);

            expect((yield* difficultyStatsRepository.findAll).length).toBe(Object.values(DifficultyEnum).length);
            expect(yield* difficultyStatsRepository.findByDifficulty(DifficultyEnum.Hard)).toStrictEqual(hardStats);
            expect((yield* difficultyStatsRepository.findByDifficulty(DifficultyEnum.Easy)).gamesCompleted).toBe(0);
        }).pipe(Effect.provide(RepositoryTestLayer))
    );
});
