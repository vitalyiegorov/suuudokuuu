import * as Context from 'effect/Context';
import * as Effect from 'effect/Effect';
import * as Layer from 'effect/Layer';

import { makeAtomically } from '../../@generic/util/make-atomically.util.ts';
import { DifficultyStatsRepository } from '../repository/difficulty-stats.repository.ts';

import type { DifficultyStatsType } from '../type/difficulty-stats.type.ts';

const mergeBestTime = (local: number, imported: number) => {
    if (local === 0 || imported === 0) {
        return Math.max(local, imported);
    }

    return Math.min(local, imported);
};

const mergeAverageTime = (local: DifficultyStatsType, imported: DifficultyStatsType) => {
    if (local.gamesWon === imported.gamesWon) {
        return Math.min(local.averageTime, imported.averageTime);
    }

    return local.gamesWon > imported.gamesWon ? local.averageTime : imported.averageTime;
};

const mergeDifficultyStats = (local: DifficultyStatsType, imported: DifficultyStatsType): DifficultyStatsType => ({
    difficulty: local.difficulty,
    gamesCompleted: Math.max(local.gamesCompleted, imported.gamesCompleted),
    gamesWon: Math.max(local.gamesWon, imported.gamesWon),
    gamesWonWithoutMistakes: Math.max(local.gamesWonWithoutMistakes, imported.gamesWonWithoutMistakes),
    gamesLost: Math.max(local.gamesLost, imported.gamesLost),
    bestScore: Math.max(local.bestScore, imported.bestScore),
    bestRating: Math.max(local.bestRating, imported.bestRating),
    isBestRatingCeiling:
        local.bestRating === imported.bestRating
            ? local.isBestRatingCeiling || imported.isBestRatingCeiling
            : (local.bestRating > imported.bestRating ? local : imported).isBestRatingCeiling,
    bestTime: mergeBestTime(local.bestTime, imported.bestTime),
    averageTime: mergeAverageTime(local, imported),
    hardcoreWon: Math.max(local.hardcoreWon, imported.hardcoreWon),
    challengesWon: Math.max(local.challengesWon, imported.challengesWon),
    challengesLost: Math.max(local.challengesLost, imported.challengesLost)
});

export class DifficultyStatsService extends Context.Service<DifficultyStatsService>()('@suuudokuuu/progress/DifficultyStatsService', {
    make: Effect.gen(function* () {
        const atomically = yield* makeAtomically;
        const difficultyStatsRepository = yield* DifficultyStatsRepository;

        return {
            findAll: difficultyStatsRepository.findAll,
            findByDifficulty: difficultyStatsRepository.findByDifficulty,
            save: difficultyStatsRepository.save,
            merge: Effect.fn('DifficultyStatsService.merge')(
                function* (imported: readonly DifficultyStatsType[]) {
                    yield* Effect.forEach(
                        imported,
                        importedStats =>
                            Effect.flatMap(difficultyStatsRepository.findByDifficulty(importedStats.difficulty), localStats =>
                                difficultyStatsRepository.save(mergeDifficultyStats(localStats, importedStats))
                            ),
                        { concurrency: 1, discard: true }
                    );
                },
                atomically,
                Effect.orDie
            )
        };
    })
}) {
    static readonly layer = Layer.effect(DifficultyStatsService, DifficultyStatsService.make).pipe(
        Layer.provide(DifficultyStatsRepository.layer)
    );
}
