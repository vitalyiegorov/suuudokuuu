import * as Layer from 'effect/Layer';

import { BackupService } from '../../backup/service/backup.service';
import { CompletedGameService } from '../../completed-game/service/completed-game.service';
import { CurrentRunService } from '../../current-run/service/current-run.service';
import { CustomThemeService } from '../../custom-theme/service/custom-theme.service';
import { DifficultyStatsService } from '../../difficulty-stats/service/difficulty-stats.service';
import { PlayerStatsService } from '../../player-stats/service/player-stats.service';
import { SettingsService } from '../../settings/service/settings.service';
import { StoreReviewService } from '../../store-review/service/store-review.service';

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
