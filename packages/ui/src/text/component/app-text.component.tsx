import {
  CompactMaxFontSizeMultiplierConstant,
  DisplayMaxFontSizeMultiplierConstant,
  MaxFontSizeMultiplierConstant,
  TextStylesConstant,
} from "@suuudokuuu/theme";
import { use } from "react";
import { Platform, type TextProps } from "react-native";

import { FitText } from "../../fit-text/component/fit-text.component.tsx";
import { SystemFontContext } from "../context/system-font.context.ts";
import { useAppTextStyles } from "../hook/use-app-text-styles.hook.ts";
import { AppTextStyles as styles } from "../style/app-text.style.ts";

import type { TextVariantType } from "../type/text-variant.type.ts";

const VariantMaxFontSizeMultipliers: Partial<Record<TextVariantType, number>> = {
  display: DisplayMaxFontSizeMultiplierConstant,
  overline: CompactMaxFontSizeMultiplierConstant,
};

const SpaceAroundLineRatio = Platform.OS === "android" ? 0.5 : 0;

interface Props extends Omit<TextProps, "ref"> {
  readonly tone?: "danger" | "hint" | "inverse" | "primary";
  readonly variant?: TextVariantType;
}

export const AppText = ({ style, tone = "primary", variant = "body", ...props }: Props) => {
  const variantStyles = useAppTextStyles(variant);
  const hasSystemFont = use(SystemFontContext);

  styles.useVariants({ tone });

  const spaceAroundLine = TextStylesConstant[variant].fontSize * SpaceAroundLineRatio;
  const spaceStyle = hasSystemFont &&
    spaceAroundLine > 0 && {
      marginBottom: -2 * spaceAroundLine,
      paddingVertical: spaceAroundLine,
      top: -spaceAroundLine,
    };
  const textStyles = [styles.text, variantStyles, spaceStyle, style];
  const maxFontSizeMultiplier =
    VariantMaxFontSizeMultipliers[variant] ?? MaxFontSizeMultiplierConstant;

  return <FitText maxFontSizeMultiplier={maxFontSizeMultiplier} {...props} style={textStyles} />;
};
