import { useLingui } from '@lingui/react/macro';
import { BackupService } from '@suuudokuuu/progress';
import * as Effect from 'effect/Effect';
import * as Option from 'effect/Option';

import { Alert } from '../../@generic/util/alert.util.ts';
import { getBrand } from '../../@generic/util/get-brand.util.ts';
import { logErrorCause } from '../../@generic/util/log-error-cause.util.ts';
import { appRuntime } from '../../storage/runtime/app.runtime.ts';
import { SettingsScreenSelectorsEnum } from '../enum/settings-screen-selectors.enum.ts';
import { settingsPickBackupFile } from '../util/settings-pick-backup-file.util.ts';

import { SettingsActionRow } from './settings-action-row.component.tsx';

export const SettingsBackupImportRow = () => {
    const { t } = useLingui();
    const { appName } = getBrand();

    const handleConfirmedImport = (backup: string) => {
        appRuntime.runFork(
            Effect.flatMap(BackupService, backupService => backupService.importBackup(backup)).pipe(
                Effect.match({
                    onFailure: () => {
                        Alert(
                            t`Backup not imported`,
                            t`This file is not a ${appName} backup, or it was made by a newer version of the app.`
                        );
                    },
                    onSuccess: () => {
                        Alert(t`Backup imported`, t`Games, statistics, and themes from the file are now on this device.`);
                    }
                }),
                Effect.tapCause(logErrorCause),
                Effect.catchDefect(() =>
                    Effect.sync(() => Alert(t`Backup not imported`, t`The backup could not be added to this device. Please try again.`))
                )
            )
        );
    };
    const handleImport = () => {
        appRuntime.runFork(
            settingsPickBackupFile.pipe(
                Effect.tap(
                    Option.match({
                        onNone: () => Effect.void,
                        onSome: backup =>
                            Effect.sync(() => {
                                Alert(
                                    t`Import backup?`,
                                    t`Games, statistics, and themes from the file are added to this device. Nothing here is removed, and your settings stay as they are.`,
                                    [
                                        { text: t`Cancel`, style: 'cancel' },
                                        { text: t`Import`, onPress: () => handleConfirmedImport(backup) }
                                    ]
                                );
                            })
                    })
                ),
                Effect.tapCause(logErrorCause)
            )
        );
    };

    return (
        <SettingsActionRow
            description={t`Add games, statistics, and themes from a backup file`}
            onPress={handleImport}
            testID={SettingsScreenSelectorsEnum.ImportBackupButton}
            title={t`Import backup`}
        />
    );
};
