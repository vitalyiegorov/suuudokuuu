import { useLingui } from "@lingui/react/macro";
import { AppDivider, AppSection } from "@suuudokuuu/ui";

import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { SettingsScreenSelectorsEnum } from "../enum/settings-screen-selectors.enum.ts";
import { useSettingsOptionLabels } from "../hook/use-settings-option-labels.hook.ts";

import { SettingsOptionLink } from "./settings-option-link.component.tsx";
import { SettingsSwitch } from "./settings-switch.component.tsx";

export const SettingsDisplaySection = () => {
  const { t } = useLingui();
  const { motionPreference, theme } = useSettings();
  const { getMotionPreferenceLabel, getThemeLabel } = useSettingsOptionLabels();

  return (
    <AppSection title={t`Display`}>
      <SettingsOptionLink
        description={t`Board colors and screen appearance`}
        href="/settings/themes"
        testID={SettingsScreenSelectorsEnum.ThemeOption}
        title={t`Theme`}
        value={getThemeLabel(theme)}
      />
      <AppDivider />
      <SettingsSwitch
        description={t`Use a dark color scheme`}
        setting="isDarkColorSchema"
        testID={SettingsScreenSelectorsEnum.DarkModeSwitch}
        title={t`Dark mode`}
      />
      <AppDivider />
      <SettingsSwitch
        description={t`Move the landscape controls panel to the left of the board`}
        setting="isLeftHanded"
        title={t`Left-handed layout`}
      />
      <AppDivider />
      <SettingsOptionLink
        description={t`How much the board and screens may move`}
        href="/settings/motion"
        testID={SettingsScreenSelectorsEnum.MotionOption}
        title={t`Animations`}
        value={getMotionPreferenceLabel(motionPreference)}
      />
    </AppSection>
  );
};
