import { AppText } from "@suuudokuuu/ui";
import { type StyleProp, Text, type TextStyle } from "react-native";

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
  const tone = isLastMistakeLeft ? "danger" : "primary";

  return (
    <AppText
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      numberOfLines={1}
      style={valueStyle}
      tone={tone}
      variant="label"
    >
      <Text testID={GameScreenSelectorsEnum.MistakesCount}>{mistakes}</Text>
      <Text>/</Text>
      <Text testID={GameScreenSelectorsEnum.MaxMistakesAllowed}>{maxMistakes}</Text>
    </AppText>
  );
};
