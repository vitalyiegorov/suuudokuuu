import * as Migrator from "effect/sql/Migrator";

import { initialMigration } from "../migration/0001-initial.migration.ts";
import { completedGameDailyDayNumberMigration } from "../migration/0002-completed-game-daily-day-number.migration.ts";
import { storeReviewMigration } from "../migration/0003-store-review.migration.ts";
import { currentRunEliminatedCandidatesMigration } from "../migration/0004-current-run-eliminated-candidates.migration.ts";
import { techniqueCampaignMigration } from "../migration/0005-technique-campaign.migration.ts";
import { hintsOnHardDifficultiesDefaultMigration } from "../migration/0006-hints-on-hard-difficulties-default.migration.ts";
import { dropTechniqueCampaignMigration } from "../migration/0007-drop-technique-campaign.migration.ts";
import { currentRunWallClockMigration } from "../migration/0008-current-run-wall-clock.migration.ts";
import { currentRunPhaseMigration } from "../migration/0009-current-run-phase.migration.ts";
import { migration0010CellMarks } from "../migration/0010-cell-marks.migration.ts";

export const runDatabaseMigrations = Migrator.make({})({
  loader: Migrator.fromRecord({
    "0001_initial": initialMigration,
    "0002_completed_game_daily_day_number": completedGameDailyDayNumberMigration,
    "0003_store_review": storeReviewMigration,
    "0004_current_run_eliminated_candidates": currentRunEliminatedCandidatesMigration,
    "0005_technique_campaign": techniqueCampaignMigration,
    "0006_hints_on_hard_difficulties_default": hintsOnHardDifficultiesDefaultMigration,
    "0007_drop_technique_campaign": dropTechniqueCampaignMigration,
    "0008_current_run_wall_clock": currentRunWallClockMigration,
    "0009_current_run_phase": currentRunPhaseMigration,
    "0010_cell_marks": migration0010CellMarks,
  }),
});
