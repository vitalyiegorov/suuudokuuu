import { expect } from 'bun:test';

import { DifficultyEnum } from '@suuudokuuu/generator';
import * as Effect from 'effect/Effect';

import { ReactivityKeyEnum } from '../../src/@generic/enum/reactivity-key.enum.ts';
import { BackupService } from '../../src/backup/service/backup.service.ts';
import { CompletedGameService } from '../../src/completed-game/service/completed-game.service.ts';
import { initialCurrentRun } from '../../src/current-run/constant/initial-current-run.constant.ts';
import { CurrentRunService } from '../../src/current-run/service/current-run.service.ts';
import { ThemeEnum } from '../../src/custom-theme/enum/theme.enum.ts';
import { CustomThemeService } from '../../src/custom-theme/service/custom-theme.service.ts';
import { DifficultyStatsService } from '../../src/difficulty-stats/service/difficulty-stats.service.ts';
import { PlayerStatsService } from '../../src/player-stats/service/player-stats.service.ts';
import { SettingsService } from '../../src/settings/service/settings.service.ts';
import { StoreReviewService } from '../../src/store-review/service/store-review.service.ts';

import { initialSettings } from './constant/initial-settings.constant.ts';
import { themeColors } from './constant/theme-colors.constant.ts';
import { describeWriteGuarantees } from './util/describe-write-guarantees.util.ts';
import { makeCompletedGame } from './util/make-completed-game.util.ts';

import type { CustomThemeType } from '../../src/custom-theme/type/custom-theme.type.ts';

const fullHistoryCount = 20;
const { CompletedGames, CustomThemes, DifficultyStats, PlayerStats, Settings } = ReactivityKeyEnum;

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
    completedGames: [makeCompletedGame(fullHistoryCount + 1)],
    difficultyStats: [mediumStats],
    playerStats: { techniqueUsageCounts: {}, dailyBestStreak: 4, playedDayNumbers: [], dailyCompletedDayNumbers: [] },
    customThemes: [theme, { ...theme, id: 'custom-second' }]
};

const fillHistory = Effect.flatMap(CompletedGameService, service =>
    service.merge(Array.from({ length: fullHistoryCount }, (_, index) => makeCompletedGame(index + 1)))
);

const winThreeGames = Effect.flatMap(DifficultyStatsService, service =>
    Effect.flatMap(service.findByDifficulty(DifficultyEnum.Medium), stats => service.save({ ...stats, gamesWon: 3 }))
);

const insertGame = Effect.flatMap(CompletedGameService, service => service.insert(makeCompletedGame(fullHistoryCount + 1)));

const importBackup = Effect.flatMap(BackupService, service => service.importBackup(JSON.stringify(backup))).pipe(Effect.orDie);

const checkClaim = (claimed: boolean) => expect(claimed).toBe(true);
const claimAfterWin = Effect.flatMap(StoreReviewService, service => service.claimAfterWin('1.0.0')).pipe(Effect.map(checkClaim));

const initializeSettings = Effect.flatMap(SettingsService, service => service.initialize(initialSettings));

const prepareData = Effect.all(
    [initializeSettings, winThreeGames, Effect.flatMap(CurrentRunService, service => service.start(initialCurrentRun))],
    { concurrency: 1 }
);

const refreshedKeys = [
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
        write: Effect.flatMap(CompletedGameService, service => service.merge([makeCompletedGame(1)]))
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
    {
        name: 'BackupService.importBackup',
        keys: [CompletedGames, DifficultyStats, PlayerStats, CustomThemes],
        write: importBackup
    },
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

describeWriteGuarantees(
    'write guarantees',
    [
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
            write: Effect.flatMap(CompletedGameService, service => service.merge([makeCompletedGame(fullHistoryCount + 1)]))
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
            setup: initializeSettings,
            write: Effect.flatMap(SettingsService, service => service.update({ language: 'de' }))
        }
    ],
    refreshedKeys.map(refreshed => ({ ...refreshed, setup: prepareData }))
);
