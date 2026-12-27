import * as Layer from 'effect/Layer';

import { BackupService } from '../../backup/service/backup.service.ts';
import { CompletedGameService } from '../../completed-game/service/completed-game.service.ts';
import { CurrentRunService } from '../../current-run/service/current-run.service.ts';
import { CustomThemeService } from '../../custom-theme/service/custom-theme.service.ts';
import { DifficultyStatsService } from '../../difficulty-stats/service/difficulty-stats.service.ts';
import { PlayerStatsService } from '../../player-stats/service/player-stats.service.ts';
import { SettingsService } from '../../settings/service/settings.service.ts';
import { StoreReviewService } from '../../store-review/service/store-review.service.ts';

export const ProgressLayer = Layer.mergeAll(
    SettingsService.layer,
    CustomThemeService.layer,
    DifficultyStatsService.layer,
    CompletedGameService.layer,
    PlayerStatsService.layer,
    CurrentRunService.layer,
    StoreReviewService.layer,
    BackupService.layer
);
