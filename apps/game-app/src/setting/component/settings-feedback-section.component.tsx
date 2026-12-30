import { useLingui } from "@lingui/react/macro";
import { AppDivider, AppSection } from "@suuudokuuu/ui";

import { SettingsScreenSelectorsEnum } from "../enum/settings-screen-selectors.enum.ts";

import { SettingsSwitch } from "./settings-switch.component.tsx";

export const SettingsFeedbackSection = () => {
  const { t } = useLingui();

  return (
    <AppSection title={t`Feedback`}>
      <SettingsSwitch
        description={t`Show elapsed time while you play`}
        setting="hasTimer"
        title={t`Timer`}
      />
      <AppDivider />
      <SettingsSwitch
        description={t`Vibrate on taps and game actions`}
        setting="hasVibration"
        title={t`Vibration`}
      />
      <AppDivider />
      <SettingsSwitch
        description={t`Hide the score and finish with a calm summary instead`}
        setting="calmMode"
        testID={SettingsScreenSelectorsEnum.CalmModeSwitch}
        title={t`Calm play`}
      />
    </AppSection>
  );
};
