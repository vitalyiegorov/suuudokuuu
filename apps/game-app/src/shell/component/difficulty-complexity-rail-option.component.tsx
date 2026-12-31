import { use } from "react";

import { ThemeContext } from "../../theme/context/theme.context.ts";
import { DifficultyComplexitySliderStyles as styles } from "../style/difficulty-complexity-slider.style.ts";
import { difficultyComplexityRailOptionGetColor } from "../util/difficulty-complexity-rail-option-get-color.util.ts";

import { DifficultyComplexityOption } from "./difficulty-complexity-option.component.tsx";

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
  const { theme } = use(ThemeContext);
  const isSelected = difficulty === selectedDifficulty;

  const optionLabelColor = difficultyComplexityRailOptionGetColor(theme, difficulty, isSelected);
  const optionLabelStyles = [styles.optionLabel, { color: optionLabelColor }];

  return (
    <DifficultyComplexityOption
      difficulty={difficulty}
      labelStyle={optionLabelStyles}
      onPress={onPress}
      style={style}
    />
  );
};
