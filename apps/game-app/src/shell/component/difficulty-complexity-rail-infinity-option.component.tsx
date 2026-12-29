import { useLingui } from "@lingui/react/macro";
import { DifficultyEnum } from "@suuudokuuu/generator";
import { DisplayMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { resolveUnistyleForAnimated } from "@suuudokuuu/ui";
import { use } from "react";
import { Pressable } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";

import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { useIridescentColor } from "../../chrome/hook/use-iridescent-color.hook.ts";
import { BlackTextStyles } from "../../chrome/style/black-text.style.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { DifficultyComplexityOptionSelectorsEnum } from "../enum/difficulty-complexity-option-selectors.enum.ts";
import { DifficultyComplexitySliderStyles as styles } from "../style/difficulty-complexity-slider.style.ts";
import { difficultyComplexityRailOptionGetColor } from "../util/difficulty-complexity-rail-option-get-color.util.ts";

import type { StyleProp, ViewStyle } from "react-native";

interface Props {
  readonly isSelected: boolean;
  readonly onPress: () => void;
  readonly style: StyleProp<ViewStyle>;
}

export const DifficultyComplexityRailInfinityOption = ({ isSelected, onPress, style }: Props) => {
  const { t } = useLingui();
  const { theme } = use(ThemeContext);
  const iridescentColor = useIridescentColor(theme, isSelected);
  const restingLabelColor = difficultyComplexityRailOptionGetColor(
    theme,
    DifficultyEnum.Infinity,
    isSelected,
  );
  const animatedLabelStyle = useAnimatedStyle(() => ({
    color: isSelected ? iridescentColor.value : restingLabelColor,
  }));
  const labelStyles = [
    resolveUnistyleForAnimated(BlackTextStyles.text),
    resolveUnistyleForAnimated(styles.optionLabel),
    animatedLabelStyle,
  ];

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={style}
      testID={`${DifficultyComplexityOptionSelectorsEnum.Option}.${DifficultyEnum.Infinity}`}
    >
      <Animated.Text
        adjustsFontSizeToFit
        maxFontSizeMultiplier={DisplayMaxFontSizeMultiplierConstant}
        numberOfLines={1}
        style={labelStyles}
      >
        {t(getDifficultyMessage(DifficultyEnum.Infinity))}
      </Animated.Text>
    </Pressable>
  );
};
