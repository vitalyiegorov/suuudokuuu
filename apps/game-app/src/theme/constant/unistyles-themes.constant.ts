import { BWDarkTheme, BWLightTheme } from './bw-theme.constant.ts';
import { ColorblindSafeDarkTheme, ColorblindSafeLightTheme } from './colorblind-safe-theme.constant.ts';
import { ColorfulDarkTheme, ColorfulLightTheme } from './colorful-theme.constant.ts';
import { HighContrastDarkTheme, HighContrastLightTheme } from './high-contrast-theme.constant.ts';
import { NewspaperDarkTheme, NewspaperLightTheme } from './newspaper-theme.constant.ts';
import { UnistylesSharedTokensConstant } from './unistyles-shared-tokens.constant.ts';

export const UnistylesThemesConstant = {
    bwLight: { colors: BWLightTheme.colors, ...UnistylesSharedTokensConstant },
    bwDark: { colors: BWDarkTheme.colors, ...UnistylesSharedTokensConstant },
    colorfulLight: { colors: ColorfulLightTheme.colors, ...UnistylesSharedTokensConstant },
    colorfulDark: { colors: ColorfulDarkTheme.colors, ...UnistylesSharedTokensConstant },
    newspaperLight: { colors: NewspaperLightTheme.colors, ...UnistylesSharedTokensConstant },
    newspaperDark: { colors: NewspaperDarkTheme.colors, ...UnistylesSharedTokensConstant },
    highContrastLight: { colors: HighContrastLightTheme.colors, ...UnistylesSharedTokensConstant },
    highContrastDark: { colors: HighContrastDarkTheme.colors, ...UnistylesSharedTokensConstant },
    colorblindSafeLight: { colors: ColorblindSafeLightTheme.colors, ...UnistylesSharedTokensConstant },
    colorblindSafeDark: { colors: ColorblindSafeDarkTheme.colors, ...UnistylesSharedTokensConstant },
    customLight: { colors: BWLightTheme.colors, ...UnistylesSharedTokensConstant },
    customDark: { colors: BWDarkTheme.colors, ...UnistylesSharedTokensConstant }
};

export type UnistylesThemeNameType = keyof typeof UnistylesThemesConstant;
