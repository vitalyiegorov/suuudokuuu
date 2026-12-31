import { ColorSchemaEnum } from "@suuudokuuu/progress";

import { createUnistylesTheme } from "../util/create-unistyles-theme.util.ts";

import { BWTheme } from "./bw-theme.constant.ts";
import { ColorblindSafeTheme } from "./colorblind-safe-theme.constant.ts";
import { ColorfulTheme } from "./colorful-theme.constant.ts";
import { HighContrastTheme } from "./high-contrast-theme.constant.ts";
import { NewspaperTheme } from "./newspaper-theme.constant.ts";

export const UnistylesThemesConstant = {
  bwLight: createUnistylesTheme(BWTheme[ColorSchemaEnum.Light].colors),
  bwDark: createUnistylesTheme(BWTheme[ColorSchemaEnum.Dark].colors),
  colorfulLight: createUnistylesTheme(ColorfulTheme[ColorSchemaEnum.Light].colors),
  colorfulDark: createUnistylesTheme(ColorfulTheme[ColorSchemaEnum.Dark].colors),
  newspaperLight: createUnistylesTheme(NewspaperTheme[ColorSchemaEnum.Light].colors),
  newspaperDark: createUnistylesTheme(NewspaperTheme[ColorSchemaEnum.Dark].colors),
  highContrastLight: createUnistylesTheme(HighContrastTheme[ColorSchemaEnum.Light].colors),
  highContrastDark: createUnistylesTheme(HighContrastTheme[ColorSchemaEnum.Dark].colors),
  colorblindSafeLight: createUnistylesTheme(ColorblindSafeTheme[ColorSchemaEnum.Light].colors),
  colorblindSafeDark: createUnistylesTheme(ColorblindSafeTheme[ColorSchemaEnum.Dark].colors),
  customLight: createUnistylesTheme(BWTheme[ColorSchemaEnum.Light].colors),
  customDark: createUnistylesTheme(BWTheme[ColorSchemaEnum.Dark].colors),
};
