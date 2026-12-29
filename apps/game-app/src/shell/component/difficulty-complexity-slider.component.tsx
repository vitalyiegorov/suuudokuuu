import { msg } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { DifficultyEnum } from "@suuudokuuu/generator";
import { use, useState } from "react";
import { View } from "react-native";

import { BlackText } from "../../chrome/component/black-text.component.tsx";
import { useSaveSettings } from "../../preference/hook/use-save-settings.hook.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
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
  const { theme } = use(ThemeContext);
  const saveSettings = useSaveSettings();
  const [failedSaveCount, setFailedSaveCount] = useState(0);

  const handleChange = (newDifficulty: DifficultyEnum) => {
    saveSettings({ lastGameDifficulty: newDifficulty }, (isSaved) => {
      if (!isSaved) {
        setFailedSaveCount((count) => count + 1);
      }
    });
  };
  const titleStyles = [styles.title, { color: theme.colors.text.primary }];
  const descriptionStyles = [styles.description, { color: theme.colors.text.hint }];

  return (
    <View style={styles.panel}>
      <View style={styles.header}>
        <BlackText style={titleStyles}>
          <Trans>Difficulty</Trans>
        </BlackText>
        <BlackText numberOfLines={1} style={descriptionStyles}>
          {t(DifficultyDescriptions[difficulty])}
        </BlackText>
      </View>

      <DifficultyComplexityRail
        difficulty={difficulty}
        key={failedSaveCount}
        onChange={handleChange}
      />
    </View>
  );
};
