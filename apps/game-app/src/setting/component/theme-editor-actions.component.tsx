import { useLingui } from "@lingui/react/macro";
import { CustomThemeService } from "@suuudokuuu/progress";
import { AppButton } from "@suuudokuuu/ui";
import * as Effect from "effect/Effect";
import { View } from "react-native";

import { Alert } from "../../@generic/util/alert.util.ts";
import { logErrorCause } from "../../@generic/util/log-error-cause.util.ts";
import { useSaveSettings } from "../../preference/hook/use-save-settings.hook.ts";
import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { appRuntime } from "../../storage/runtime/app.runtime.ts";
import { useCustomThemes } from "../../theme/hook/use-custom-themes.hook.ts";
import { createCustomTheme } from "../../theme/util/create-custom-theme.util.ts";
import { ThemeEditorScreenSelectorsEnum } from "../enum/theme-editor-screen-selectors.enum.ts";
import { ThemeEditorScreenStyles as styles } from "../style/theme-editor-screen.style.ts";

import type { CustomThemeType } from "@suuudokuuu/progress";

interface Props {
  readonly draftTheme: CustomThemeType;
  readonly onLeave: () => void;
}

export const ThemeEditorActions = ({ draftTheme, onLeave }: Props) => {
  const { t } = useLingui();
  const saveSettings = useSaveSettings();
  const customThemes = useCustomThemes();
  const { theme: activeThemeId } = useSettings();

  const deleteTheme = () => {
    appRuntime.runFork(
      Effect.flatMap(CustomThemeService, (customThemeService) =>
        customThemeService.remove(draftTheme.id),
      ).pipe(
        Effect.tap(() => Effect.sync(onLeave)),
        Effect.tapCause(logErrorCause),
      ),
    );
  };
  const deleteActiveTheme = () => {
    saveSettings({ theme: draftTheme.sourceTheme }, (isSaved) => {
      if (isSaved) {
        deleteTheme();
      }
    });
  };
  const handleDelete = () => {
    Alert(t`Delete theme`, t`This theme will be removed permanently.`, [
      { text: t`Cancel`, style: "cancel" },
      {
        text: t`Delete`,
        style: "destructive",
        onPress: activeThemeId === draftTheme.id ? deleteActiveTheme : deleteTheme,
      },
    ]);
  };
  const handleDuplicate = () => {
    const draftThemeName = draftTheme.name;
    const duplicateName = t`${draftThemeName} copy`;

    appRuntime.runFork(
      Effect.flatMap(CustomThemeService, (customThemeService) =>
        customThemeService.upsert(createCustomTheme(duplicateName, draftTheme.id, customThemes)),
      ).pipe(
        Effect.tap(() => Effect.sync(onLeave)),
        Effect.tapCause(logErrorCause),
      ),
    );
  };

  return (
    <View style={styles.buttonRow}>
      <AppButton
        onPress={handleDuplicate}
        size="compact"
        style={styles.button}
        text={t`Duplicate`}
        variant="secondary"
      />
      <AppButton
        onPress={handleDelete}
        size="compact"
        style={styles.button}
        testID={ThemeEditorScreenSelectorsEnum.DeleteButton}
        text={t`Delete`}
        variant="secondary"
      />
    </View>
  );
};
