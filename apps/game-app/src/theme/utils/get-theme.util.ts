import { ColorSchemaEnum, ThemeEnum } from '@suuudokuuu/progress';

import { BWDarkTheme, BWLightTheme } from '../themes/bw.theme.ts';
import { ColorblindSafeDarkTheme, ColorblindSafeLightTheme } from '../themes/colorblind-safe.theme.ts';
import { ColorfulDarkTheme, ColorfulLightTheme } from '../themes/colorful.theme.ts';
import { HighContrastDarkTheme, HighContrastLightTheme } from '../themes/high-contrast.theme.ts';
import { NewspaperDarkTheme, NewspaperLightTheme } from '../themes/newspaper.ts';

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
