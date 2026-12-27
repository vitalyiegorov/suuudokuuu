import { useLingui } from '@lingui/react/macro';
import { AppSettingsDivider, AppSettingsSection } from '@suuudokuuu/ui';

import { SettingsBackupExportRow } from './settings-backup-export-row.component.tsx';
import { SettingsBackupImportRow } from './settings-backup-import-row.component.tsx';

export const SettingsBackupSection = () => {
    const { t } = useLingui();

    return (
        <AppSettingsSection title={t`Backup`}>
            <SettingsBackupExportRow />
            <AppSettingsDivider />
            <SettingsBackupImportRow />
        </AppSettingsSection>
    );
};
