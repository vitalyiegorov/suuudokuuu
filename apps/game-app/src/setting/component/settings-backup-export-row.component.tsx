import { useLingui } from '@lingui/react/macro';
import { BackupService } from '@suuudokuuu/progress';
import * as Clock from 'effect/Clock';
import * as Effect from 'effect/Effect';

import { Alert } from '../../@generic/util/alert.util.ts';
import { logErrorCause } from '../../@generic/util/log-error-cause.util.ts';
import { appRuntime } from '../../storage/runtime/app.runtime.ts';
import { SettingsScreenSelectorsEnum } from '../enum/settings-screen-selectors.enum.ts';
import { settingsShareBackupFile } from '../util/settings-share-backup-file.util.ts';

import { SettingsActionRow } from './settings-action-row.component.tsx';

export const SettingsBackupExportRow = () => {
    const { t } = useLingui();

    const handleExport = () => {
        appRuntime.runFork(
            Effect.flatMap(BackupService, backupService => backupService.exportBackup()).pipe(
                Effect.zip(Clock.currentTimeMillis),
                Effect.flatMap(([backup, now]) =>
                    settingsShareBackupFile(backup, `suuudokuuu-backup-${new Date(now).toISOString().slice(0, 10)}.json`)
                ),
                Effect.tapCause(logErrorCause),
                Effect.catchCause(() =>
                    Effect.sync(() => Alert(t`Backup not exported`, t`The backup file could not be saved. Please try again.`))
                )
            )
        );
    };

    return (
        <SettingsActionRow
            description={t`Save your games, statistics, and themes to a file`}
            onPress={handleExport}
            testID={SettingsScreenSelectorsEnum.ExportBackupButton}
            title={t`Export backup`}
        />
    );
};
