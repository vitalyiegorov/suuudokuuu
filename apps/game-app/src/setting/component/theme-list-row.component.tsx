import { useLingui } from "@lingui/react/macro";
import { AppButton, AppSettingsRow } from "@suuudokuuu/ui";
import { router } from "expo-router";
import Check from "lucide-react-native/icons/check";
import Pencil from "lucide-react-native/icons/pencil";
import { use } from "react";
import { Pressable, View } from "react-native";

import { getWebButtonStateProps } from "../../chrome/util/get-web-button-state-props.util.ts";
import { useSaveSettings } from "../../preference/hook/use-save-settings.hook.ts";
import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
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
  const { theme } = use(ThemeContext);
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
    <View style={styles.trailing}>
      <View style={styles.checkSlot}>
        {isSelected && (
          <Check color={theme.colors.text.primary} height={22} strokeWidth={2.25} width={22} />
        )}
      </View>
      <AppButton
        accessibilityLabel={editLabel}
        icon={Pencil}
        onPress={handleEdit}
        size="compact"
        variant="secondary"
      />
    </View>
  );

  return (
    <Pressable
      accessibilityLabel={title}
      accessibilityRole="button"
      accessibilityState={accessibilityState}
      {...getWebButtonStateProps(accessibilityState)}
      onPress={handlePress}
      style={styles.pressable}
    >
      <AppSettingsRow description={description} title={title} trailing={trailing} />
    </Pressable>
  );
};
