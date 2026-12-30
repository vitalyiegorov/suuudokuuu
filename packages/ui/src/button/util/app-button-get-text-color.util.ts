import type { AppButtonVariantType } from "../type/app-button-variant.type.ts";
import type { ThemeInterface } from "@suuudokuuu/theme";

export const appButtonGetTextColor = (
  { colors }: Pick<ThemeInterface, "colors">,
  variant: AppButtonVariantType,
): string =>
  ({
    danger: colors.dangerText,
    plain: colors.text.primary,
    primary: colors.inkText,
    secondary: colors.surface.raisedText,
  })[variant];
