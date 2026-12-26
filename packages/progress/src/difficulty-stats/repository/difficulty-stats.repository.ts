import * as Context from 'effect/Context';
import * as Effect from 'effect/Effect';
import * as Layer from 'effect/Layer';
import * as Option from 'effect/Option';
import * as Reactivity from 'effect/reactivity/Reactivity';
import * as Schema from 'effect/Schema';
import * as SqlClient from 'effect/sql/SqlClient';
import * as SqlSchema from 'effect/sql/SqlSchema';

import { ReactivityKeyEnum } from '../../@generic/enum/reactivity-key.enum.ts';
import { DifficultySchema } from '../../@generic/schema/difficulty.schema.ts';
import { DifficultyStatsSchema } from '../schema/difficulty-stats.schema.ts';

import type { DifficultyStatsType } from '../type/difficulty-stats.type.ts';
import type { DifficultyEnum } from '@suuudokuuu/generator';

export class DifficultyStatsRepository extends Context.Service<DifficultyStatsRepository>()(
    '@suuudokuuu/progress/DifficultyStatsRepository',
    {
        make: Effect.gen(function* () {
            const sql = yield* SqlClient.SqlClient;
            const reactivity = yield* Reactivity.Reactivity;
            const findAllStats = SqlSchema.findAll({
                Request: Schema.Void,
                Result: DifficultyStatsSchema,
                execute: () => sql`SELECT * FROM difficulty_stats`
            });
            const findStatsByDifficulty = SqlSchema.findOneOption({
                Request: DifficultySchema,
                Result: DifficultyStatsSchema,
                execute: difficulty => sql`SELECT * FROM difficulty_stats WHERE difficulty = ${difficulty}`
            });
            const replaceStats = SqlSchema.void({
                Request: DifficultyStatsSchema,
                execute: stats => sql`INSERT OR REPLACE INTO difficulty_stats ${sql.insert(stats)}`
            });

            return {
                findAll: findAllStats().pipe(Effect.orDie),
                findByDifficulty: (difficulty: DifficultyEnum) =>
                    findStatsByDifficulty(difficulty).pipe(
                        Effect.map(
                            Option.getOrElse(() => ({
                                difficulty,
                                gamesCompleted: 0,
                                gamesWon: 0,
                                gamesWonWithoutMistakes: 0,
                                gamesLost: 0,
                                bestScore: 0,
                                bestRating: 0,
                                isBestRatingCeiling: false,
                                bestTime: 0,
                                averageTime: 0,
                                hardcoreWon: 0,
                                challengesWon: 0,
                                challengesLost: 0
                            }))
                        ),
                        Effect.orDie
                    ),
                save: (stats: DifficultyStatsType) =>
                    replaceStats(stats).pipe(
                        Effect.andThen(sql.afterCommit(reactivity.invalidate([ReactivityKeyEnum.DifficultyStats]))),
                        Effect.orDie
                    )
            };
        })
    }
) {
    static readonly layer = Layer.effect(DifficultyStatsRepository, DifficultyStatsRepository.make);
}
