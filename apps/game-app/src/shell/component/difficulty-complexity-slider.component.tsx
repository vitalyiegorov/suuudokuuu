import { msg } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { DifficultyEnum } from "@suuudokuuu/generator";
import { AppText, useAppLayout } from "@suuudokuuu/ui";
import { useState } from "react";
import { View } from "react-native";

import { ShortScreenHeightConstant } from "../../@generic/constant/short-screen-height.constant.ts";
import { useSaveSettings } from "../../preference/hook/use-save-settings.hook.ts";
import { DifficultyComplexitySliderStyles as styles } from "../style/difficulty-complexity-slider.style.ts";

import { DifficultyComplexityRail } from "./difficulty-complexity-rail.component.tsx";

import type { MessageDescriptor } from "@lingui/core";

const DifficultyDescriptions: Record<DifficultyEnum, MessageDescriptor> = {
  [DifficultyEnum.Newbie]: msg`Gentle start`,
  [DifficultyEnum.Easy]: msg`Light warm-up`,
  [DifficultyEnum.Medium]: msg`Balanced solve`,
  [DifficultyEnum.Hard]: msg`Deep focus`,
  [DifficultyEnum.Nightmare]: msg`Expert grid`,
  [DifficultyEnum.Hell]: msg`Forcing chains`,
  [DifficultyEnum.Infinity]: msg`World-record puzzles`,
};

interface Props {
  readonly difficulty: DifficultyEnum;
}

export const DifficultyComplexitySlider = ({ difficulty }: Props) => {
  const { t } = useLingui();
  const isShortScreen = useAppLayout().height < ShortScreenHeightConstant;
  const saveSettings = useSaveSettings();
  const [failedSaveCount, setFailedSaveCount] = useState(0);

  const handleChange = (newDifficulty: DifficultyEnum) => {
    saveSettings({ lastGameDifficulty: newDifficulty }, (isSaved) => {
      if (!isSaved) {
        setFailedSaveCount((count) => count + 1);
      }
    });
  };

  return (
    <View style={styles.panel(isShortScreen)}>
      <View style={styles.header}>
        <AppText variant="captionStrong">
          <Trans>Difficulty</Trans>
        </AppText>
        <AppText numberOfLines={1} style={styles.description} tone="hint" variant="caption">
          {t(DifficultyDescriptions[difficulty])}
        </AppText>
      </View>

      <DifficultyComplexityRail
        difficulty={difficulty}
        key={failedSaveCount}
        onChange={handleChange}
      />
    </View>
  );
};
