import { expect } from 'bun:test';

import { describe, it } from '@effect/vitest';
import { DifficultyEnum } from '@suuudokuuu/generator';
import { makeTestSqlClientLayer } from '@suuudokuuu/test-kit';
import * as Effect from 'effect/Effect';
import * as Layer from 'effect/Layer';
import * as Option from 'effect/Option';
import * as Schema from 'effect/Schema';
import * as Migrator from 'effect/sql/Migrator';
import * as SqlClient from 'effect/sql/SqlClient';

import { initialCurrentRun } from '../../src/current-run/constant/initial-current-run.constant.ts';
import { RunPhaseEnum } from '../../src/current-run/enum/run-phase.enum.ts';
import { CurrentRunRepository } from '../../src/current-run/repository/current-run.repository.ts';
import { CurrentRunSchema } from '../../src/current-run/schema/current-run.schema.ts';
import { initialMigration } from '../../src/database/migration/0001-initial.migration.ts';
import { completedGameDailyDayNumberMigration } from '../../src/database/migration/0002-completed-game-daily-day-number.migration.ts';
import { storeReviewMigration } from '../../src/database/migration/0003-store-review.migration.ts';
import { currentRunEliminatedCandidatesMigration } from '../../src/database/migration/0004-current-run-eliminated-candidates.migration.ts';
import { techniqueCampaignMigration } from '../../src/database/migration/0005-technique-campaign.migration.ts';
import { hintsOnHardDifficultiesDefaultMigration } from '../../src/database/migration/0006-hints-on-hard-difficulties-default.migration.ts';
import { dropTechniqueCampaignMigration } from '../../src/database/migration/0007-drop-technique-campaign.migration.ts';
import { currentRunWallClockMigration } from '../../src/database/migration/0008-current-run-wall-clock.migration.ts';
import { runDatabaseMigrations } from '../../src/database/util/run-database-migrations.util.ts';
import { SettingsSchema } from '../../src/settings/schema/settings.schema.ts';
import { initialSettings } from '../@generic/constant/initial-settings.constant.ts';
import { ProgressTestLayer } from '../@generic/layer/progress-test.layer.ts';

const gameFinishedBeforeUpgrade = {
    difficulty: DifficultyEnum.Easy,
    encodedState: 'encoded',
    rating: 1.5,
    isRatingCeiling: 0,
    elapsedTime: 300,
    score: 900,
    mistakes: 0,
    maxMistakes: 3,
    completedAt: 1000
};

const migrationsBeforePhase = {
    '0001_initial': initialMigration,
    '0002_completed_game_daily_day_number': completedGameDailyDayNumberMigration,
    '0003_store_review': storeReviewMigration,
    '0004_current_run_eliminated_candidates': currentRunEliminatedCandidatesMigration,
    '0005_technique_campaign': techniqueCampaignMigration,
    '0006_hints_on_hard_difficulties_default': hintsOnHardDifficultiesDefaultMigration,
    '0007_drop_technique_campaign': dropTechniqueCampaignMigration,
    '0008_current_run_wall_clock': currentRunWallClockMigration
};

const pauseFlagPhases = [
    [0, 0, 0, RunPhaseEnum.PLAYING],
    [1, 1, 0, RunPhaseEnum.PAUSED],
    [1, 0, 1, RunPhaseEnum.AWAY],
    [1, 0, 0, RunPhaseEnum.FINISHED]
] as const;

const encodeRunBeforePhase = (isPaused: number, shouldShowPauseScreen: number, shouldResumeOnFocus: number) =>
    Effect.map(Schema.encodeEffect(CurrentRunSchema)(initialCurrentRun), ({ phase, ...run }) => ({
        ...run,
        isPaused,
        shouldShowPauseScreen,
        shouldResumeOnFocus
    }));

describe('database migrations', () => {
    it.effect('creates every table once', () =>
        Effect.gen(function* () {
            const sql = yield* SqlClient.SqlClient;
            const tables = yield* sql<{ readonly name: string }>`
                SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE 'effect_%' ORDER BY name
            `;

            expect(tables.map(table => table.name)).toStrictEqual([
                'completed_games',
                'current_run',
                'custom_themes',
                'difficulty_stats',
                'player_stats',
                'settings',
                'store_review'
            ]);
            expect(yield* runDatabaseMigrations).toStrictEqual([]);
        }).pipe(Effect.provide(ProgressTestLayer))
    );

    it.effect('adds an empty daily day number to games finished before the upgrade', () =>
        Effect.gen(function* () {
            const sql = yield* SqlClient.SqlClient;

            yield* Migrator.make({})({ loader: Migrator.fromRecord({ '0001_initial': initialMigration }) });
            yield* sql`INSERT INTO completed_games ${sql.insert(gameFinishedBeforeUpgrade)}`;

            expect(yield* runDatabaseMigrations).toStrictEqual([
                [2, 'completed_game_daily_day_number'],
                [3, 'store_review'],
                [4, 'current_run_eliminated_candidates'],
                [5, 'technique_campaign'],
                [6, 'hints_on_hard_difficulties_default'],
                [7, 'drop_technique_campaign'],
                [8, 'current_run_wall_clock'],
                [9, 'current_run_phase']
            ]);
            expect(yield* sql`SELECT daily_day_number, score FROM completed_games`).toStrictEqual([{ dailyDayNumber: null, score: 900 }]);
        }).pipe(Effect.provide(makeTestSqlClientLayer()))
    );
    it.effect('preserves an existing run with no committed eliminations when upgrading', () =>
        Effect.gen(function* () {
            const sql = yield* SqlClient.SqlClient;

            yield* Migrator.make({})({
                loader: Migrator.fromRecord({
                    '0001_initial': initialMigration,
                    '0002_completed_game_daily_day_number': completedGameDailyDayNumberMigration,
                    '0003_store_review': storeReviewMigration
                })
            });

            const { eliminatedCandidates, elapsedRemainderMs, clockCheckpointMs, ...runBeforeUpgrade } = yield* encodeRunBeforePhase(
                0,
                0,
                0
            );

            yield* sql`INSERT INTO current_run ${sql.insert({ id: 1, ...runBeforeUpgrade })}`;

            expect(yield* runDatabaseMigrations).toStrictEqual([
                [4, 'current_run_eliminated_candidates'],
                [5, 'technique_campaign'],
                [6, 'hints_on_hard_difficulties_default'],
                [7, 'drop_technique_campaign'],
                [8, 'current_run_wall_clock'],
                [9, 'current_run_phase']
            ]);
            expect(
                yield* sql`SELECT eliminated_candidates, elapsed_remainder_ms, clock_checkpoint_ms, score FROM current_run`
            ).toStrictEqual([{ eliminatedCandidates, elapsedRemainderMs, clockCheckpointMs, score: initialCurrentRun.score }]);
        }).pipe(Effect.provide(makeTestSqlClientLayer()))
    );

    it.effect('turns hints on the hardest puzzles on for settings saved with the old default', () =>
        Effect.gen(function* () {
            const sql = yield* SqlClient.SqlClient;

            yield* Migrator.make({})({
                loader: Migrator.fromRecord({
                    '0001_initial': initialMigration,
                    '0002_completed_game_daily_day_number': completedGameDailyDayNumberMigration,
                    '0003_store_review': storeReviewMigration,
                    '0004_current_run_eliminated_candidates': currentRunEliminatedCandidatesMigration,
                    '0005_technique_campaign': techniqueCampaignMigration
                })
            });
            yield* sql`INSERT INTO settings ${sql.insert({ id: 1, ...(yield* Schema.encodeEffect(SettingsSchema)(initialSettings)) })}`;

            expect(yield* runDatabaseMigrations).toStrictEqual([
                [6, 'hints_on_hard_difficulties_default'],
                [7, 'drop_technique_campaign'],
                [8, 'current_run_wall_clock'],
                [9, 'current_run_phase']
            ]);
            expect(yield* sql`SELECT allow_hints_on_hard_difficulties, has_timer FROM settings`).toStrictEqual([
                { allowHintsOnHardDifficulties: 1, hasTimer: 1 }
            ]);
        }).pipe(Effect.provide(makeTestSqlClientLayer()))
    );

    it.effect('drops the technique campaign tables and their progress when upgrading', () =>
        Effect.gen(function* () {
            const sql = yield* SqlClient.SqlClient;

            yield* Migrator.make({})({
                loader: Migrator.fromRecord({
                    '0001_initial': initialMigration,
                    '0002_completed_game_daily_day_number': completedGameDailyDayNumberMigration,
                    '0003_store_review': storeReviewMigration,
                    '0004_current_run_eliminated_candidates': currentRunEliminatedCandidatesMigration,
                    '0005_technique_campaign': techniqueCampaignMigration,
                    '0006_hints_on_hard_difficulties_default': hintsOnHardDifficultiesDefaultMigration
                })
            });
            yield* sql`INSERT INTO technique_mastery ${sql.insert({ technique: 1, seenCount: 2, unassistedCount: 1 })}`;
            yield* sql`INSERT INTO campaign_progress ${sql.insert({ technique: 1, teachingSeen: 1 })}`;

            expect(yield* runDatabaseMigrations).toStrictEqual([
                [7, 'drop_technique_campaign'],
                [8, 'current_run_wall_clock'],
                [9, 'current_run_phase']
            ]);
            expect(yield* sql`SELECT name FROM sqlite_master WHERE name IN ('campaign_progress', 'technique_mastery')`).toStrictEqual([]);
        }).pipe(Effect.provide(makeTestSqlClientLayer()))
    );

    it.effect('folds the pause flags of a run saved before the upgrade into its phase', () =>
        Effect.forEach(
            pauseFlagPhases,
            ([isPaused, shouldShowPauseScreen, shouldResumeOnFocus, phase]) =>
                Effect.gen(function* () {
                    const sql = yield* SqlClient.SqlClient;

                    yield* Migrator.make({})({ loader: Migrator.fromRecord(migrationsBeforePhase) });
                    yield* sql`INSERT INTO current_run ${sql.insert({ id: 1, ...(yield* encodeRunBeforePhase(isPaused, shouldShowPauseScreen, shouldResumeOnFocus)) })}`;

                    expect(yield* runDatabaseMigrations).toStrictEqual([[9, 'current_run_phase']]);
                    expect(Option.getOrThrow(yield* Effect.flatMap(CurrentRunRepository, repository => repository.get)).phase).toBe(phase);
                }).pipe(Effect.provide(CurrentRunRepository.layer.pipe(Layer.provideMerge(makeTestSqlClientLayer())))),
            { concurrency: 1 }
        )
    );
});
