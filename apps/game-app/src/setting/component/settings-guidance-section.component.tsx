import { useLingui } from "@lingui/react/macro";
import { AppSettingsDivider, AppSettingsSection } from "@suuudokuuu/ui";

import { SettingsScreenSelectorsEnum } from "../enum/settings-screen-selectors.enum.ts";

import { SettingsSwitch } from "./settings-switch.component.tsx";

export const SettingsGuidanceSection = () => {
  const { t } = useLingui();

  return (
    <AppSettingsSection title={t`Guidance`}>
      <SettingsSwitch
        description={t`Show the row, column, and box for the selected cell`}
        setting="showAreas"
        title={t`Highlight areas`}
      />
      <AppSettingsDivider />
      <SettingsSwitch
        description={t`Show cells with the same number as the selected cell`}
        setting="showIdenticalNumbers"
        title={t`Highlight matching numbers`}
      />
      <AppSettingsDivider />
      <SettingsSwitch
        description={t`Animate completed rows, columns, and boxes`}
        setting="showComboAnimation"
        title={t`Completion animations`}
      />
      <AppSettingsDivider />
      <SettingsSwitch
        description={t`Shade cells that already have a number`}
        setting="showFilledNumbers"
        title={t`Highlight filled numbers`}
      />
      <AppSettingsDivider />
      <SettingsSwitch
        description={t`Show matching notes for the selected cell`}
        setting="showActiveCandidates"
        title={t`Highlight pencil marks`}
      />
      <AppSettingsDivider />
      <SettingsSwitch
        description={t`Color cells to follow an idea`}
        setting="showColorMarks"
        testID={SettingsScreenSelectorsEnum.ColorMarksSwitch}
        title={t`Color marks`}
      />
      <AppSettingsDivider />
      <SettingsSwitch
        description={t`Keep selection after tapping outside the board`}
        setting="keepActiveCell"
        title={t`Keep cell selected`}
      />
      <AppSettingsDivider />
      <SettingsSwitch
        description={t`Offer hints on Nightmare, Hell, and Infinity puzzles too`}
        setting="allowHintsOnHardDifficulties"
        title={t`Hints on the hardest puzzles`}
      />
    </AppSettingsSection>
  );
};
