import { TextStylesConstant } from "@suuudokuuu/theme";
import { useWindowDimensions } from "react-native";

import type { TextVariantType } from "../type/text-variant.type.ts";

export const useCappedTextStyle = (variant: TextVariantType, maximumScale: number) => {
  const { fontScale } = useWindowDimensions();

  const { fontSize, lineHeight } = TextStylesConstant[variant];
  const scale = Math.min(fontScale, maximumScale);

  return { fontSize: fontSize * scale, lineHeight: lineHeight * scale };
};
