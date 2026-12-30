import { CompactMaxFontSizeMultiplierConstant, TextStylesConstant } from "@suuudokuuu/theme";
import { useWindowDimensions } from "react-native";

import { AppText } from "./app-text.component.tsx";

import type { ComponentProps } from "react";

interface Props extends Omit<
  ComponentProps<typeof AppText>,
  "adjustsFontSizeToFit" | "allowFontScaling" | "maxFontSizeMultiplier"
> {
  readonly maximumScale?: number;
}

export const AppFitText = ({
  maximumScale = CompactMaxFontSizeMultiplierConstant,
  numberOfLines = 1,
  style,
  variant = "body",
  ...props
}: Props) => {
  const { fontScale } = useWindowDimensions();
  const { fontSize, lineHeight } = TextStylesConstant[variant];
  const scale = Math.min(fontScale, maximumScale);
  const textStyles = [{ fontSize: fontSize * scale, lineHeight: lineHeight * scale }, style];

  return (
    <AppText
      {...props}
      adjustsFontSizeToFit
      allowFontScaling={false}
      maxFontSizeMultiplier={maximumScale}
      numberOfLines={numberOfLines}
      style={textStyles}
      variant={variant}
    />
  );
};
