import { ColorSchemaEnum } from '@suuudokuuu/progress';

import { BWTheme } from './bw-theme.constant.ts';
import { ColorblindSafeTheme } from './colorblind-safe-theme.constant.ts';
import { ColorfulTheme } from './colorful-theme.constant.ts';
import { HighContrastTheme } from './high-contrast-theme.constant.ts';
import { NewspaperTheme } from './newspaper-theme.constant.ts';
import { UnistylesSharedTokensConstant } from './unistyles-shared-tokens.constant.ts';

export const UnistylesThemesConstant = {
    bwLight: { colors: BWTheme[ColorSchemaEnum.Light].colors, ...UnistylesSharedTokensConstant },
    bwDark: { colors: BWTheme[ColorSchemaEnum.Dark].colors, ...UnistylesSharedTokensConstant },
    colorfulLight: { colors: ColorfulTheme[ColorSchemaEnum.Light].colors, ...UnistylesSharedTokensConstant },
    colorfulDark: { colors: ColorfulTheme[ColorSchemaEnum.Dark].colors, ...UnistylesSharedTokensConstant },
    newspaperLight: { colors: NewspaperTheme[ColorSchemaEnum.Light].colors, ...UnistylesSharedTokensConstant },
    newspaperDark: { colors: NewspaperTheme[ColorSchemaEnum.Dark].colors, ...UnistylesSharedTokensConstant },
    highContrastLight: { colors: HighContrastTheme[ColorSchemaEnum.Light].colors, ...UnistylesSharedTokensConstant },
    highContrastDark: { colors: HighContrastTheme[ColorSchemaEnum.Dark].colors, ...UnistylesSharedTokensConstant },
    colorblindSafeLight: { colors: ColorblindSafeTheme[ColorSchemaEnum.Light].colors, ...UnistylesSharedTokensConstant },
    colorblindSafeDark: { colors: ColorblindSafeTheme[ColorSchemaEnum.Dark].colors, ...UnistylesSharedTokensConstant },
    customLight: { colors: BWTheme[ColorSchemaEnum.Light].colors, ...UnistylesSharedTokensConstant },
    customDark: { colors: BWTheme[ColorSchemaEnum.Dark].colors, ...UnistylesSharedTokensConstant }
};
