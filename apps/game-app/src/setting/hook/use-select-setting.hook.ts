import * as Effect from "effect/Effect";
import { router, useNavigation } from "expo-router";
import { useRef } from "react";

import { isDefined } from "@rnw-community/shared";

import { logErrorCause } from "../../@generic/util/log-error-cause.util.ts";
import { useSaveSettings } from "../../preference/hook/use-save-settings.hook.ts";
import { appRuntime } from "../../storage/runtime/app.runtime.ts";
import { i18nActivateLanguage } from "../../storage/util/i18n-activate-language.util.ts";

import type { SettingsType } from "@suuudokuuu/progress";

export const useSelectSetting = () => {
  const saveSettings = useSaveSettings();
  const navigation = useNavigation();
  const isSaving = useRef(false);

  return (
    patch: Partial<Pick<SettingsType, "cellMargin" | "fontSize" | "motionPreference" | "language">>,
  ) => {
    if (isSaving.current) {
      return;
    }
    isSaving.current = true;
    saveSettings(patch, (isSaved) => {
      isSaving.current = false;
      if (!isSaved) {
        return;
      }

      if (isDefined(patch.language)) {
        appRuntime.runFork(
          i18nActivateLanguage(patch.language).pipe(Effect.tapCause(logErrorCause)),
        );
      }

      if (navigation.isFocused()) {
        router.back();
      }
    });
  };
};
