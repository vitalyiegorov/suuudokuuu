import { useLingui } from "@lingui/react/macro";
import { DisplayMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { Pressable } from "react-native";

import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { BlackText } from "../../chrome/component/black-text.component.tsx";
import { DifficultyComplexityOptionSelectorsEnum } from "../enum/difficulty-complexity-option-selectors.enum.ts";

import type { DifficultyEnum } from "@suuudokuuu/generator";
import type { StyleProp, TextStyle, ViewStyle } from "react-native";

interface Props {
  readonly difficulty: DifficultyEnum;
  readonly labelStyle: StyleProp<TextStyle>;
  readonly onPress: () => void;
  readonly style: StyleProp<ViewStyle>;
}

export const DifficultyComplexityOption = ({ difficulty, labelStyle, onPress, style }: Props) => {
  const { t } = useLingui();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={style}
      testID={`${DifficultyComplexityOptionSelectorsEnum.Option}.${difficulty}`}
    >
      <BlackText
        maxFontSizeMultiplier={DisplayMaxFontSizeMultiplierConstant}
        numberOfLines={1}
        style={labelStyle}
      >
        {t(getDifficultyMessage(difficulty))}
      </BlackText>
    </Pressable>
  );
};
