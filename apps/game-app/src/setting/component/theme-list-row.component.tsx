import { useLingui } from "@lingui/react/macro";
import { AppIconButton, AppPressable, AppRow } from "@suuudokuuu/ui";
import { router } from "expo-router";
import Pencil from "lucide-react-native/icons/pencil";
import { View } from "react-native";

import { SelectedCheck } from "../../chrome/component/selected-check.component.tsx";
import { getWebButtonStateProps } from "../../chrome/util/get-web-button-state-props.util.ts";
import { useSaveSettings } from "../../preference/hook/use-save-settings.hook.ts";
import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { isCustomThemeId } from "../../theme/type-guard/is-custom-theme-id.type-guard.ts";
import { ThemeListRowStyles as styles } from "../style/theme-list-row.style.ts";

import type { ThemeIdType } from "../../theme/type/theme-id.type.ts";

interface Props {
  readonly description?: string;
  readonly themeId: ThemeIdType;
  readonly title: string;
}

export const ThemeListRow = ({ description, themeId, title }: Props) => {
  const { t } = useLingui();
  const saveSettings = useSaveSettings();
  const isSelected = useSettings().theme === themeId;
  const isCustom = isCustomThemeId(themeId);

  const handlePress = () => saveSettings({ theme: themeId });
  const handleEdit = () =>
    router.push({
      pathname: "/settings/themes/editor",
      params: isCustom ? { customThemeId: themeId } : { sourceThemeId: themeId },
    });

  const editLabel = isCustom ? t`Edit` : t`Customize`;
  const accessibilityState = { selected: isSelected };

  const trailing = (
    <>
      <View style={styles.checkSlot}>{isSelected && <SelectedCheck />}</View>
      <AppIconButton accessibilityLabel={editLabel} icon={Pencil} onPress={handleEdit} size="sm" />
    </>
  );

  return (
    <AppPressable
      accessibilityLabel={title}
      accessibilityRole="button"
      accessibilityState={accessibilityState}
      {...getWebButtonStateProps(accessibilityState)}
      focusRing="inside"
      onPress={handlePress}
    >
      <AppRow description={description} isSelected={isSelected} title={title} trailing={trailing} />
    </AppPressable>
  );
};
