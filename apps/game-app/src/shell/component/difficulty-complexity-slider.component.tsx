import { msg } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { DifficultyEnum } from "@suuudokuuu/generator";
import { AppText, useAppLayout } from "@suuudokuuu/ui";
import { useState } from "react";
import { View } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { ShortScreenHeightConstant } from "../../@generic/constant/short-screen-height.constant.ts";
import { useSaveSettings } from "../../preference/hook/use-save-settings.hook.ts";
import { DifficultyComplexitySliderStyles as styles } from "../style/difficulty-complexity-slider.style.ts";

import { DifficultyComplexityRail } from "./difficulty-complexity-rail.component.tsx";

import type { MessageDescriptor } from "@lingui/core";
import type { ReactNode } from "react";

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
  readonly trailing?: ReactNode;
}

export const DifficultyComplexitySlider = ({ difficulty, trailing }: Props) => {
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

  const headerStyles = [styles.header, isDefined(trailing) && styles.headerWithTrailing];

  return (
    <View style={styles.panel(isShortScreen)}>
      <View style={headerStyles}>
        <AppText variant="captionStrong">
          <Trans>Difficulty</Trans>
        </AppText>
        {trailing ?? (
          <AppText numberOfLines={2} style={styles.description} tone="hint" variant="caption">
            {t(DifficultyDescriptions[difficulty])}
          </AppText>
        )}
      </View>

      <DifficultyComplexityRail
        difficulty={difficulty}
        key={failedSaveCount}
        onChange={handleChange}
      />
    </View>
  );
};
