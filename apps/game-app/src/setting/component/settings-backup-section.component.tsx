import { useLingui } from "@lingui/react/macro";
import { AppDivider, AppSection } from "@suuudokuuu/ui";

import { SettingsBackupExportRow } from "./settings-backup-export-row.component.tsx";
import { SettingsBackupImportRow } from "./settings-backup-import-row.component.tsx";

export const SettingsBackupSection = () => {
  const { t } = useLingui();

  return (
    <AppSection title={t`Backup`}>
      <SettingsBackupExportRow />
      <AppDivider />
      <SettingsBackupImportRow />
    </AppSection>
  );
};
