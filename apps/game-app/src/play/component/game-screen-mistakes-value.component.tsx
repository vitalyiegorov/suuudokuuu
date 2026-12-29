import { FitText } from "@suuudokuuu/ui";
import { use } from "react";
import { type StyleProp, Text, type TextStyle } from "react-native";

import { ThemeContext } from "../../theme/context/theme.context.ts";
import { GameScreenSelectorsEnum } from "../enum/game-screen-selectors.enum.ts";

interface Props {
  readonly maxMistakes: number;
  readonly isLastMistakeLeft: boolean;
  readonly maxFontSizeMultiplier: number;
  readonly mistakes: number;
  readonly valueStyle: StyleProp<TextStyle>;
}

export const GameScreenMistakesValue = ({
  maxMistakes,
  isLastMistakeLeft,
  maxFontSizeMultiplier,
  mistakes,
  valueStyle,
}: Props) => {
  const { theme } = use(ThemeContext);
  const mistakesColor = isLastMistakeLeft ? theme.colors.danger : theme.colors.text.primary;
  const mistakesTextStyles = [valueStyle, { color: mistakesColor, textAlign: "center" as const }];

  return (
    <FitText
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      numberOfLines={1}
      style={mistakesTextStyles}
    >
      <Text testID={GameScreenSelectorsEnum.MistakesCount}>{mistakes}</Text>
      <Text>/</Text>
      <Text testID={GameScreenSelectorsEnum.MaxMistakesAllowed}>{maxMistakes}</Text>
    </FitText>
  );
};
