import type { AppButtonVariantType } from "../type/app-button-variant.type.ts";
import type { UnistylesThemeInterface } from "@suuudokuuu/theme";

export const appButtonGetTextColor = (
  { accentFill, colors }: Pick<UnistylesThemeInterface, "accentFill" | "colors">,
  variant: AppButtonVariantType,
): string =>
  ({
    accent: accentFill.text,
    danger: colors.dangerText,
    plain: colors.text.primary,
    primary: colors.inkText,
    secondary: colors.surface.raisedText,
  })[variant];
