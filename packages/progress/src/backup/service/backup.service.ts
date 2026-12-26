import * as Context from 'effect/Context';
import * as Effect from 'effect/Effect';
import * as Layer from 'effect/Layer';
import * as Schema from 'effect/Schema';

import { makeAtomically } from '../../@generic/util/make-atomically.util';
import { CompletedGameSchema } from '../../completed-game/schema/completed-game.schema';
import { CompletedGameService } from '../../completed-game/service/completed-game.service';
import { CustomThemeSchema } from '../../custom-theme/schema/custom-theme.schema';
import { CustomThemeService } from '../../custom-theme/service/custom-theme.service';
import { DifficultyStatsSchema } from '../../difficulty-stats/schema/difficulty-stats.schema';
import { DifficultyStatsService } from '../../difficulty-stats/service/difficulty-stats.service';
import { PlayerStatsSchema } from '../../player-stats/schema/player-stats.schema';
import { PlayerStatsService } from '../../player-stats/service/player-stats.service';

const BackupSchema = Schema.fromJsonString(
    Schema.Struct({
        version: Schema.Literal(1),
        completedGames: Schema.Array(Schema.toType(CompletedGameSchema)),
        difficultyStats: Schema.Array(Schema.toType(DifficultyStatsSchema)),
        playerStats: Schema.toType(PlayerStatsSchema),
        customThemes: Schema.Array(Schema.toType(CustomThemeSchema))
    })
);

export class BackupService extends Context.Service<BackupService>()('@suuudokuuu/progress/BackupService', {
    make: Effect.gen(function* () {
        const atomically = yield* makeAtomically;
        const completedGameService = yield* CompletedGameService;
        const difficultyStatsService = yield* DifficultyStatsService;
        const playerStatsService = yield* PlayerStatsService;
        const customThemeService = yield* CustomThemeService;

        return {
            exportBackup: Effect.fn('BackupService.exportBackup')(
                function* () {
                    const [completedGames, difficultyStats, playerStats, customThemes] = yield* Effect.all([
                        completedGameService.findAll,
                        difficultyStatsService.findAll,
                        playerStatsService.get,
                        customThemeService.findAll
                    ]);

                    return yield* Schema.encodeEffect(BackupSchema)({
                        version: 1,
                        completedGames,
                        difficultyStats,
                        playerStats,
                        customThemes
                    });
                },
                atomically,
                Effect.orDie
            ),
            importBackup: Effect.fn('BackupService.importBackup')(function* (backupJson: string) {
                const backup = yield* Schema.decodeEffect(BackupSchema)(backupJson);

                yield* Effect.gen(function* () {
                    yield* completedGameService.merge(backup.completedGames);
                    yield* difficultyStatsService.merge(backup.difficultyStats);
                    yield* playerStatsService.merge(backup.playerStats);
                    yield* customThemeService.merge(backup.customThemes);
                }).pipe(atomically, Effect.orDie);
            })
        };
    })
}) {
    static readonly layer = Layer.effect(BackupService, BackupService.make).pipe(
        Layer.provide(
            Layer.mergeAll(CompletedGameService.layer, DifficultyStatsService.layer, PlayerStatsService.layer, CustomThemeService.layer)
        )
    );
}
