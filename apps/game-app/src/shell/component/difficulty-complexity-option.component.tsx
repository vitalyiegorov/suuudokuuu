import { useLingui } from "@lingui/react/macro";
import { DisplayMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { AppPressable, AppText } from "@suuudokuuu/ui";

import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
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
        style={labelStyle}
        variant="captionStrong"
      >
        {t(getDifficultyMessage(difficulty))}
      </AppText>
    </AppPressable>
  );
};
