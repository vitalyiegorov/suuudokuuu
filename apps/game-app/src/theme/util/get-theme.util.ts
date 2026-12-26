import { ColorSchemaEnum, ThemeEnum } from '@suuudokuuu/progress';

import { BWDarkTheme, BWLightTheme } from '../constant/bw-theme.constant.ts';
import { ColorblindSafeDarkTheme, ColorblindSafeLightTheme } from '../constant/colorblind-safe-theme.constant.ts';
import { ColorfulDarkTheme, ColorfulLightTheme } from '../constant/colorful-theme.constant.ts';
import { HighContrastDarkTheme, HighContrastLightTheme } from '../constant/high-contrast-theme.constant.ts';
import { NewspaperDarkTheme, NewspaperLightTheme } from '../constant/newspaper-theme.constant.ts';

export const getTheme = (theme: ThemeEnum, colorShema: ColorSchemaEnum) => {
    const themesConfig: Record<ThemeEnum, Record<ColorSchemaEnum, typeof BWLightTheme>> = {
        [ThemeEnum.BlackAndWhite]: {
            [ColorSchemaEnum.Dark]: BWDarkTheme,
            [ColorSchemaEnum.Light]: BWLightTheme
        },
        [ThemeEnum.Colorful]: {
            [ColorSchemaEnum.Dark]: ColorfulDarkTheme,
            [ColorSchemaEnum.Light]: ColorfulLightTheme
        },
        [ThemeEnum.Newspaper]: {
            [ColorSchemaEnum.Dark]: NewspaperDarkTheme,
            [ColorSchemaEnum.Light]: NewspaperLightTheme
        },
        [ThemeEnum.HighContrast]: {
            [ColorSchemaEnum.Dark]: HighContrastDarkTheme,
            [ColorSchemaEnum.Light]: HighContrastLightTheme
        },
        [ThemeEnum.ColorblindSafe]: {
            [ColorSchemaEnum.Dark]: ColorblindSafeDarkTheme,
            [ColorSchemaEnum.Light]: ColorblindSafeLightTheme
        }
    };

    return themesConfig[theme][colorShema];
};
