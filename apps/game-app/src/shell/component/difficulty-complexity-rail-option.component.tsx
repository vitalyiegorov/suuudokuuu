import { useLingui } from "@lingui/react/macro";
import { DisplayMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { AppPressable, AppText } from "@suuudokuuu/ui";
import { use } from "react";

import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { DifficultyComplexityOptionSelectorsEnum } from "../enum/difficulty-complexity-option-selectors.enum.ts";
import { DifficultyComplexitySliderStyles as styles } from "../style/difficulty-complexity-slider.style.ts";
import { difficultyComplexityRailOptionGetColor } from "../util/difficulty-complexity-rail-option-get-color.util.ts";

import type { DifficultyEnum } from "@suuudokuuu/generator";
import type { StyleProp, ViewStyle } from "react-native";

interface Props {
  readonly difficulty: DifficultyEnum;
  readonly onPress: () => void;
  readonly selectedDifficulty: DifficultyEnum;
  readonly style: StyleProp<ViewStyle>;
}

export const DifficultyComplexityRailOption = (props: Props) => {
  const { difficulty, onPress, selectedDifficulty, style } = props;
  const { t } = useLingui();
  const { theme } = use(ThemeContext);
  const isSelected = difficulty === selectedDifficulty;

  const optionLabelColor = difficultyComplexityRailOptionGetColor(theme, difficulty, isSelected);
  const optionLabelStyles = [styles.optionLabel, { color: optionLabelColor }];

  return (
    <AppPressable
      accessibilityRole="button"
      onPress={onPress}
      style={style}
      testID={`${DifficultyComplexityOptionSelectorsEnum.Option}.${difficulty}`}
    >
      <AppText
        adjustsFontSizeToFit
        maxFontSizeMultiplier={DisplayMaxFontSizeMultiplierConstant}
        numberOfLines={1}
        style={optionLabelStyles}
        variant="captionStrong"
      >
        {t(getDifficultyMessage(difficulty))}
      </AppText>
    </AppPressable>
  );
};
