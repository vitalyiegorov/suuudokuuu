import { AppSettingsRow, AppToggle } from "@suuudokuuu/ui";
import { ImpactFeedbackStyle } from "expo-haptics";

import { emptyFn } from "@rnw-community/shared";

import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { useVibration } from "../../preference/hook/use-vibration.hook.ts";
import { updateSettings } from "../../preference/util/update-settings.util.ts";

import type { SettingsType } from "@suuudokuuu/progress";

interface Props {
  readonly setting: {
    [Key in keyof SettingsType]: SettingsType[Key] extends boolean ? Key : never;
  }[keyof SettingsType];
  readonly title: string;
  readonly description?: string;
  readonly testID?: string;
}

export const SettingsSwitch = ({ setting, title, description, testID }: Props) => {
  const settingValue = useSettings()[setting];
  const [, hapticImpact] = useVibration();
  const handleValueChange = (newValue: boolean) => {
    hapticImpact(ImpactFeedbackStyle.Light);
    void updateSettings({ [setting]: newValue }).catch(emptyFn);
  };
  const trailing = (
    <AppToggle
      accessibilityLabel={title}
      onValueChange={handleValueChange}
      testID={testID}
      value={settingValue}
    />
  );

  return <AppSettingsRow description={description} title={title} trailing={trailing} />;
};
