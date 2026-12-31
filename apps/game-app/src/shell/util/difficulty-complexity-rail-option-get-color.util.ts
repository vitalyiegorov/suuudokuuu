import { DifficultyEnum } from "@suuudokuuu/generator";
import { getReadableColor } from "@suuudokuuu/theme";

import { applyColorAlpha } from "../../@generic/util/apply-color-alpha.util.ts";

import type { ThemeInterface } from "@suuudokuuu/theme";

export const difficultyComplexityRailOptionGetColor = (
  theme: Pick<ThemeInterface, "colors">,
  difficulty: DifficultyEnum,
  isSelected: boolean,
): string => {
  if (isSelected && difficulty === DifficultyEnum.Hell) {
    return theme.colors.danger;
  }

  if (isSelected && difficulty === DifficultyEnum.Infinity) {
    return getReadableColor(
      applyColorAlpha(theme.colors.accent, 1),
      theme.colors.text.primary,
      theme.colors.background,
    );
  }

  if (isSelected) {
    return theme.colors.text.primary;
  }

  return theme.colors.text.hint;
};
