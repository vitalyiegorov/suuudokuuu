import {
  CompactMaxFontSizeMultiplierConstant,
  DisplayMaxFontSizeMultiplierConstant,
  MaxFontSizeMultiplierConstant,
} from "@suuudokuuu/theme";

import { FitText } from "../../fit-text/component/fit-text.component.tsx";
import { useAppTextStyles } from "../hook/use-app-text-styles.hook.ts";
import { AppTextStyles as styles } from "../style/app-text.style.ts";

import type { TextVariantType } from "../type/text-variant.type.ts";
import type { TextProps } from "react-native";

const VariantMaxFontSizeMultipliers: Partial<Record<TextVariantType, number>> = {
  display: DisplayMaxFontSizeMultiplierConstant,
  overline: CompactMaxFontSizeMultiplierConstant,
};

interface Props extends Omit<TextProps, "ref"> {
  readonly tone?: "danger" | "hint" | "inverse" | "primary";
  readonly variant?: TextVariantType;
}

export const AppText = ({ style, tone = "primary", variant = "body", ...props }: Props) => {
  const variantStyles = useAppTextStyles(variant);

  styles.useVariants({ tone });

  const textStyles = [styles.text, variantStyles, style];
  const maxFontSizeMultiplier =
    VariantMaxFontSizeMultipliers[variant] ?? MaxFontSizeMultiplierConstant;

  return <FitText maxFontSizeMultiplier={maxFontSizeMultiplier} {...props} style={textStyles} />;
};
