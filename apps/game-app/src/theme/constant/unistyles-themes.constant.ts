import { ColorSchemaEnum } from "@suuudokuuu/progress";
import {
  ContentWidthConstant,
  ControlSizeConstant,
  ControlStateConstant,
  RadiusConstant,
  SpacingConstant,
  TextStylesConstant,
} from "@suuudokuuu/theme";

import { BWTheme } from "./bw-theme.constant.ts";
import { ColorblindSafeTheme } from "./colorblind-safe-theme.constant.ts";
import { ColorfulTheme } from "./colorful-theme.constant.ts";
import { HighContrastTheme } from "./high-contrast-theme.constant.ts";
import { NewspaperTheme } from "./newspaper-theme.constant.ts";

import type { UnistylesThemeInterface } from "@suuudokuuu/theme";

const sharedTokens: Omit<UnistylesThemeInterface, "colors"> = {
  spacing: SpacingConstant,
  text: TextStylesConstant,
  control: ControlSizeConstant,
  state: ControlStateConstant,
  radius: RadiusConstant,
  contentWidth: ContentWidthConstant,
};

export const UnistylesThemesConstant = {
  bwLight: { colors: BWTheme[ColorSchemaEnum.Light].colors, ...sharedTokens },
  bwDark: { colors: BWTheme[ColorSchemaEnum.Dark].colors, ...sharedTokens },
  colorfulLight: { colors: ColorfulTheme[ColorSchemaEnum.Light].colors, ...sharedTokens },
  colorfulDark: { colors: ColorfulTheme[ColorSchemaEnum.Dark].colors, ...sharedTokens },
  newspaperLight: { colors: NewspaperTheme[ColorSchemaEnum.Light].colors, ...sharedTokens },
  newspaperDark: { colors: NewspaperTheme[ColorSchemaEnum.Dark].colors, ...sharedTokens },
  highContrastLight: { colors: HighContrastTheme[ColorSchemaEnum.Light].colors, ...sharedTokens },
  highContrastDark: { colors: HighContrastTheme[ColorSchemaEnum.Dark].colors, ...sharedTokens },
  colorblindSafeLight: {
    colors: ColorblindSafeTheme[ColorSchemaEnum.Light].colors,
    ...sharedTokens,
  },
  colorblindSafeDark: { colors: ColorblindSafeTheme[ColorSchemaEnum.Dark].colors, ...sharedTokens },
  customLight: { colors: BWTheme[ColorSchemaEnum.Light].colors, ...sharedTokens },
  customDark: { colors: BWTheme[ColorSchemaEnum.Dark].colors, ...sharedTokens },
};
