import { describe, it } from '@effect/vitest';
import { TimelineEventKindEnum } from '@suuudokuuu/encoder';
import { DifficultyEnum, emptyScoredCells } from '@suuudokuuu/generator';
import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';
import { assert } from 'chai';
import * as Effect from 'effect/Effect';
import * as Exit from 'effect/Exit';
import { identity } from 'effect/Function';
import * as SqlClient from 'effect/sql/SqlClient';
import * as TestClock from 'effect/testing/TestClock';

import { ReactivityKeyEnum } from '../../src/@generic/enum/reactivity-key.enum';
import { BackupService } from '../../src/backup/service/backup.service';
import { CompletedGameService } from '../../src/completed-game/service/completed-game.service';
import { initialCurrentRun } from '../../src/current-run/constant/initial-current-run.constant';
import { CurrentRunService } from '../../src/current-run/service/current-run.service';
import { ThemeEnum } from '../../src/custom-theme/enum/theme.enum';
import { CustomThemeService } from '../../src/custom-theme/service/custom-theme.service';
import { DifficultyStatsService } from '../../src/difficulty-stats/service/difficulty-stats.service';
import { PlayerStatsService } from '../../src/player-stats/service/player-stats.service';
import { SettingsService } from '../../src/settings/service/settings.service';
import { StoreReviewService } from '../../src/store-review/service/store-review.service';

import { initialSettings } from './constant/initial-settings.constant';
import { themeColors } from './constant/theme-colors.constant';
import { ProgressTestLayer } from './layer/progress-test.layer';
import { trackInvalidations } from './util/track-invalidations.util';

import type { CompletedGameType } from '../../src/completed-game/type/completed-game.type';
import type { CurrentRunType } from '../../src/current-run/type/current-run.type';
import type { CustomThemeType } from '../../src/custom-theme/type/custom-theme.type';
import type * as Layer from 'effect/Layer';

type ProgressEffectType = Effect.Effect<unknown, never, Layer.Success<typeof ProgressTestLayer>>;

const startedSudokuString = '530070000600195000098000060800060003400803001700020006060000280000419005000080079';
const placedSudokuString = `534${startedSudokuString.slice(3)}`;
const placedCell = { x: 2, y: 0, value: 4, group: 0 };
const cellEvent = { kind: TimelineEventKindEnum.Cell, cellIndex: 2, value: 4, ts: 0 } as const;
const countedCellEvent = { ...cellEvent, technique: SolutionTechniqueEnum.NakedSingle };
const fieldState = { candidates: {}, eliminatedCandidates: {} };
const inputState = { inputMode: 'candidate', showAutoCandidates: true } as const;
const fullHistoryCount = 20;
const finishedAtMs = 1_000_000;

const makeGame = (completedAt: number): CompletedGameType => ({
    difficulty: DifficultyEnum.Medium,
    encodedState: `game-${completedAt}`,
    rating: 2.5,
    isRatingCeiling: false,
    elapsedTime: 300,
    score: 1200,
    mistakes: 0,
    maxMistakes: 3,
    completedAt,
    dailyDayNumber: null
});

const theme: CustomThemeType = {
    id: 'custom-first',
    name: 'First',
    schemaVersion: 2,
    sourceTheme: ThemeEnum.Colorful,
    colors: { light: themeColors, dark: themeColors },
    createdAt: 1000,
    updatedAt: 1000
};

const mediumStats = {
    difficulty: DifficultyEnum.Medium,
    gamesCompleted: 9,
    gamesWon: 9,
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
};

const backup = {
    version: 1,
    completedGames: [makeGame(fullHistoryCount + 1)],
    difficultyStats: [mediumStats],
    playerStats: { techniqueUsageCounts: {}, dailyBestStreak: 4, playedDayNumbers: [], dailyCompletedDayNumbers: [] },
    customThemes: [theme, { ...theme, id: 'custom-second' }]
};

const saveRun = (run: Partial<CurrentRunType> = {}) =>
    Effect.flatMap(CurrentRunService, service =>
        service.start({ ...initialCurrentRun, sudokuString: startedSudokuString, difficulty: DifficultyEnum.Medium, ...run })
    );

const fillHistory = Effect.flatMap(CompletedGameService, service =>
    service.merge(Array.from({ length: fullHistoryCount }, (_, index) => makeGame(index + 1)))
);

const winThreeGames = Effect.flatMap(DifficultyStatsService, service =>
    Effect.flatMap(service.findByDifficulty(DifficultyEnum.Medium), stats => service.save({ ...stats, gamesWon: 3 }))
);

const insertGame = Effect.flatMap(CompletedGameService, service => service.insert(makeGame(fullHistoryCount + 1)));

const importBackup = Effect.flatMap(BackupService, service => service.importBackup(JSON.stringify(backup))).pipe(Effect.orDie);

const claimAfterWin = Effect.flatMap(StoreReviewService, service => service.claimAfterWin('1.0.0')).pipe(
    Effect.tap(isClaimed => Effect.sync(() => void assert.isTrue(isClaimed)))
);

const onRun = (write: (service: CurrentRunService['Service']) => ProgressEffectType) => Effect.flatMap(CurrentRunService, write);

const readDatabase = Effect.flatMap(SqlClient.SqlClient, sql =>
    Effect.forEach(
        ['current_run', 'difficulty_stats', 'player_stats', 'completed_games', 'custom_themes', 'settings'],
        table => Effect.map(sql.unsafe(`SELECT * FROM ${table}`), rows => [table, rows] as const),
        { concurrency: 1 }
    )
).pipe(
    Effect.map(entries => Object.fromEntries(entries)),
    Effect.orDie
);

const planFailure = (operation: 'DELETE' | 'INSERT', table: string, condition = 'TRUE') =>
    Effect.flatMap(SqlClient.SqlClient, sql =>
        sql.unsafe(
            `CREATE TRIGGER planned_failure BEFORE ${operation} ON ${table} WHEN ${condition} BEGIN SELECT RAISE(ABORT, 'planned failure'); END`
        )
    );

const removeFailure = Effect.flatMap(SqlClient.SqlClient, sql => sql`DROP TRIGGER planned_failure`);

const atomicWrites: readonly {
    readonly name: string;
    readonly operation: 'DELETE' | 'INSERT';
    readonly failingTable: string;
    readonly failingCondition?: string;
    readonly changedTables: readonly string[];
    readonly setup: ProgressEffectType;
    readonly write: ProgressEffectType;
}[] = [
    {
        name: 'finishing a run as won',
        operation: 'DELETE',
        failingTable: 'completed_games',
        changedTables: ['current_run', 'player_stats', 'difficulty_stats', 'completed_games'],
        setup: Effect.all([TestClock.setTime(finishedAtMs), fillHistory, saveRun()], { concurrency: 1 }),
        write: onRun(service => service.finish(true, false))
    },
    {
        name: 'a move that counts a technique',
        operation: 'INSERT',
        failingTable: 'player_stats',
        changedTables: ['current_run', 'player_stats'],
        setup: saveRun({ timelineEvents: [cellEvent] }),
        write: onRun(service => service.classifyMove({ cell: placedCell, technique: SolutionTechniqueEnum.NakedSingle }))
    },
    {
        name: 'a backup import',
        operation: 'INSERT',
        failingTable: 'custom_themes',
        changedTables: ['completed_games', 'difficulty_stats', 'player_stats', 'custom_themes'],
        setup: Effect.void,
        write: importBackup
    },
    {
        name: 'a game insert with its history trim',
        operation: 'DELETE',
        failingTable: 'completed_games',
        changedTables: ['completed_games'],
        setup: fillHistory,
        write: insertGame
    },
    {
        name: 'a bulk game insert with its history trim',
        operation: 'DELETE',
        failingTable: 'completed_games',
        changedTables: ['completed_games'],
        setup: fillHistory,
        write: Effect.flatMap(CompletedGameService, service => service.merge([makeGame(fullHistoryCount + 1)]))
    },
    {
        name: 'a merge of statistics for two difficulties',
        operation: 'INSERT',
        failingTable: 'difficulty_stats',
        failingCondition: `NEW.difficulty = '${DifficultyEnum.Hard}'`,
        changedTables: ['difficulty_stats'],
        setup: Effect.void,
        write: Effect.flatMap(DifficultyStatsService, service =>
            service.merge([mediumStats, { ...mediumStats, difficulty: DifficultyEnum.Hard }])
        )
    },
    {
        name: 'a merge of two themes',
        operation: 'INSERT',
        failingTable: 'custom_themes',
        failingCondition: "NEW.id = 'custom-second'",
        changedTables: ['custom_themes'],
        setup: Effect.void,
        write: Effect.flatMap(CustomThemeService, service => service.merge([theme, { ...theme, id: 'custom-second' }]))
    },
    {
        name: 'a settings update',
        operation: 'INSERT',
        failingTable: 'settings',
        changedTables: ['settings'],
        setup: Effect.flatMap(SettingsService, service => service.initialize(initialSettings)),
        write: Effect.flatMap(SettingsService, service => service.update({ language: 'de' }))
    }
];

const { CompletedGames, CurrentRun, CustomThemes, DifficultyStats, PlayerStats, RunClock, Settings } = ReactivityKeyEnum;
const runKeys = [CurrentRun, RunClock];

const challengeRun = { isChallengeRun: true, wallClockStartMs: 1 };

const refreshedKeys: readonly {
    readonly name: string;
    readonly keys: readonly ReactivityKeyEnum[];
    readonly run?: Partial<CurrentRunType>;
    readonly write: ProgressEffectType;
}[] = [
    {
        name: 'CurrentRunService.start',
        keys: runKeys,
        write: onRun(service =>
            service.start({
                sudokuString: startedSudokuString,
                difficulty: DifficultyEnum.Medium,
                rating: 0,
                isRatingCeiling: false,
                isChallengeRun: false,
                maxMistakes: 3,
                dailyDayNumber: 0
            })
        )
    },
    { name: 'CurrentRunService.load', keys: runKeys, write: onRun(service => service.load(initialCurrentRun)) },
    { name: 'CurrentRunService.reset', keys: runKeys, write: onRun(service => service.reset) },
    { name: 'CurrentRunService.pause', keys: runKeys, write: onRun(service => service.pause()) },
    { name: 'CurrentRunService.resume', keys: runKeys, write: onRun(service => service.resume) },
    { name: 'CurrentRunService.tick', keys: [RunClock], write: onRun(service => service.tick) },
    { name: 'CurrentRunService.stopClock', keys: runKeys, write: onRun(service => service.stopClock) },
    { name: 'CurrentRunService.focus', keys: runKeys, write: onRun(service => service.focus(true)) },
    { name: 'CurrentRunService.returnToRun', keys: runKeys, write: onRun(service => service.returnToRun) },
    { name: 'CurrentRunService.leaveRun', keys: runKeys, run: challengeRun, write: onRun(service => service.leaveRun) },
    { name: 'CurrentRunService.screenshot', keys: runKeys, run: challengeRun, write: onRun(service => service.screenshot) },
    {
        name: 'CurrentRunService.save',
        keys: runKeys,
        write: onRun(service =>
            service.save({ ...fieldState, sudokuString: placedSudokuString, correctCell: placedCell, scoredCells: emptyScoredCells })
        )
    },
    {
        name: 'CurrentRunService.classifyMove',
        keys: [...runKeys, PlayerStats],
        write: onRun(service => service.classifyMove({ cell: placedCell, technique: SolutionTechniqueEnum.NakedSingle }))
    },
    { name: 'CurrentRunService.openHint', keys: runKeys, write: onRun(service => service.openHint(SolutionTechniqueEnum.Guess)) },
    { name: 'CurrentRunService.revealHintLevel', keys: runKeys, write: onRun(service => service.revealHintLevel) },
    { name: 'CurrentRunService.hint', keys: runKeys, write: onRun(service => service.hint([])) },
    {
        name: 'CurrentRunService.undo of a counted move',
        keys: [...runKeys, PlayerStats],
        run: { sudokuString: placedSudokuString, timelineEvents: [countedCellEvent] },
        write: onRun(service => service.undo({ ...fieldState, sudokuString: startedSudokuString }))
    },
    {
        name: 'CurrentRunService.redo of a counted move',
        keys: [...runKeys, PlayerStats],
        run: { undoneMoves: [countedCellEvent] },
        write: onRun(service => service.redo({ ...fieldState, sudokuString: placedSudokuString }))
    },
    { name: 'CurrentRunService.mistake', keys: runKeys, write: onRun(service => service.mistake(placedCell)) },
    { name: 'CurrentRunService.toggleAutoCandidates', keys: runKeys, write: onRun(service => service.toggleAutoCandidates(inputState)) },
    { name: 'CurrentRunService.toggleInputMode', keys: runKeys, write: onRun(service => service.toggleInputMode(inputState)) },
    {
        name: 'CurrentRunService.toggleCellCandidate',
        keys: runKeys,
        write: onRun(service => service.toggleCellCandidate({ candidates: {}, cell: placedCell }))
    },
    {
        name: 'CurrentRunService.finish of a win',
        keys: [...runKeys, PlayerStats, DifficultyStats, CompletedGames],
        write: onRun(service => service.finish(true, false))
    },
    {
        name: 'CurrentRunService.finish of a loss',
        keys: [...runKeys, PlayerStats, DifficultyStats],
        write: onRun(service => service.finish(false, false))
    },
    { name: 'DifficultyStatsService.save', keys: [DifficultyStats], write: winThreeGames },
    {
        name: 'PlayerStatsService.save',
        keys: [PlayerStats],
        write: Effect.flatMap(PlayerStatsService, service => service.save(backup.playerStats))
    },
    { name: 'CompletedGameService.insert', keys: [CompletedGames], write: insertGame },
    {
        name: 'CompletedGameService.merge',
        keys: [CompletedGames],
        write: Effect.flatMap(CompletedGameService, service => service.merge([makeGame(1)]))
    },
    {
        name: 'CustomThemeService.upsert',
        keys: [CustomThemes],
        write: Effect.flatMap(CustomThemeService, service => service.upsert(theme))
    },
    {
        name: 'CustomThemeService.remove',
        keys: [CustomThemes],
        write: Effect.flatMap(CustomThemeService, service => service.remove(theme.id))
    },
    { name: 'BackupService.importBackup', keys: [CompletedGames, DifficultyStats, PlayerStats, CustomThemes], write: importBackup },
    {
        name: 'CustomThemeService.merge of two themes',
        keys: [CustomThemes],
        write: Effect.flatMap(CustomThemeService, service => service.merge([theme, { ...theme, id: 'custom-second' }]))
    },
    {
        name: 'DifficultyStatsService.merge of two difficulties',
        keys: [DifficultyStats],
        write: Effect.flatMap(DifficultyStatsService, service =>
            service.merge([mediumStats, { ...mediumStats, difficulty: DifficultyEnum.Hard }])
        )
    },
    {
        name: 'SettingsService.update',
        keys: [Settings],
        write: Effect.flatMap(SettingsService, service => service.update({ language: 'de' }))
    },
    { name: 'StoreReviewService.claimAfterWin', keys: [], write: claimAfterWin }
];

describe('write guarantees', () => {
    it.effect.each(atomicWrites)(
        'rolls back $name when its last statement fails',
        ({ operation, failingTable, failingCondition, changedTables, setup, write }) =>
            Effect.gen(function* () {
                yield* setup;

                const before = yield* readDatabase;

                yield* planFailure(operation, failingTable, failingCondition);

                assert.isTrue(Exit.isFailure(yield* Effect.exit(write)));
                assert.deepStrictEqual(yield* readDatabase, before);

                yield* removeFailure;
                yield* write;

                const after = yield* readDatabase;

                for (const table of changedTables) {
                    assert.notDeepEqual(after[table], before[table], table);
                }
            }).pipe(Effect.provide(ProgressTestLayer))
    );

    it.effect.each(atomicWrites)('refreshes $name only after it commits', ({ operation, failingTable, failingCondition, setup, write }) =>
        Effect.gen(function* () {
            yield* setup;

            const context = yield* Effect.context<SqlClient.SqlClient>();
            const readsAtRefresh = yield* trackInvalidations(() => Effect.runSyncExitWith(context)(readDatabase));

            yield* planFailure(operation, failingTable, failingCondition);

            assert.isTrue(Exit.isFailure(yield* Effect.exit(write)));
            assert.isEmpty(readsAtRefresh);

            yield* removeFailure;
            yield* write;

            const after = Exit.succeed(yield* readDatabase);

            assert.isNotEmpty(readsAtRefresh);

            for (const read of readsAtRefresh) {
                assert.deepStrictEqual(read, after);
            }
        }).pipe(Effect.scoped, Effect.provide(ProgressTestLayer))
    );

    it.effect.each(refreshedKeys)(
        '$name refreshes each of its keys once, but not when an outer transaction rolls back',
        ({ keys, run, write }) =>
            Effect.gen(function* () {
                yield* Effect.flatMap(SettingsService, service => service.initialize(initialSettings));
                yield* saveRun({ timelineEvents: [cellEvent], ...run });
                yield* winThreeGames;

                const invalidatedKeys = yield* trackInvalidations(identity);
                const sql = yield* SqlClient.SqlClient;

                yield* write.pipe(Effect.andThen(Effect.fail('planned failure')), sql.withTransaction, Effect.flip);

                assert.isEmpty(invalidatedKeys);

                yield* write;

                assert.sameMembers(invalidatedKeys, [...keys]);
            }).pipe(Effect.scoped, Effect.provide(ProgressTestLayer))
    );
});
