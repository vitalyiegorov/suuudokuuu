import { AppText } from "@suuudokuuu/ui";

import { getMistakesValueText } from "../../@generic/util/get-mistakes-value-text.util.ts";

import type { StyleProp, TextStyle } from "react-native";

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
      {getMistakesValueText(mistakes, maxMistakes)}
    </AppText>
  );
};
