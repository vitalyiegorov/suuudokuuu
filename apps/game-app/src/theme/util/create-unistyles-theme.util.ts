import {
  ContentWidthConstant,
  ControlSizeConstant,
  ControlStateConstant,
  RadiusConstant,
  SpacingConstant,
  TextStylesConstant,
  getAccentFill,
} from "@suuudokuuu/theme";

import type { ThemeInterface, UnistylesThemeInterface } from "@suuudokuuu/theme";

export const createUnistylesTheme = (
  colors: ThemeInterface["colors"],
): UnistylesThemeInterface => ({
  accentFill: getAccentFill(colors.accent),
  colors,
  contentWidth: ContentWidthConstant,
  control: ControlSizeConstant,
  radius: RadiusConstant,
  spacing: SpacingConstant,
  state: ControlStateConstant,
  text: TextStylesConstant,
});
