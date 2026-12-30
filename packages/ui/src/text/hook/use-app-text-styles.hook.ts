import { TextStylesConstant } from "@suuudokuuu/theme";
import { use } from "react";

import { SystemFontContext } from "../context/system-font.context.ts";
import { AppTextStyles as styles } from "../style/app-text.style.ts";

import type { TextVariantType } from "../type/text-variant.type.ts";

export const useAppTextStyles = (variant: TextVariantType) => {
  const hasSystemFont = use(SystemFontContext);

  const isMedium = TextStylesConstant[variant].fontFamily === TextStylesConstant.body.fontFamily;
  const interStyle = isMedium ? styles.medium : styles.bold;
  const systemStyle = isMedium ? styles.systemMedium : styles.systemBold;

  return [styles[variant], hasSystemFont ? systemStyle : interStyle];
};
