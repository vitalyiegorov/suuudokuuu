import { Trans } from "@lingui/react/macro";
import { use, useState } from "react";
import { View } from "react-native";

import { BlackText } from "../../chrome/component/black-text.component.tsx";
import { useSaveSettings } from "../../preference/hook/use-save-settings.hook.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { DifficultyComplexitySliderStyles as styles } from "../style/difficulty-complexity-slider.style.ts";

import { DifficultyComplexityRail } from "./difficulty-complexity-rail.component.tsx";

import type { DifficultyEnum } from "@suuudokuuu/generator";

interface Props {
  readonly difficulty: DifficultyEnum;
}

export const DifficultyComplexitySlider = ({ difficulty }: Props) => {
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

  return (
    <View style={styles.panel}>
      <View style={styles.header}>
        <View style={styles.difficultySummary}>
          <BlackText style={titleStyles}>
            <Trans>Difficulty</Trans>
          </BlackText>
        </View>
      </View>

      <DifficultyComplexityRail
        difficulty={difficulty}
        key={failedSaveCount}
        onChange={handleChange}
      />
    </View>
  );
};
