import { ThemeEnum } from '@suuudokuuu/progress';

import { BWTheme } from '../constant/bw-theme.constant.ts';
import { ColorblindSafeTheme } from '../constant/colorblind-safe-theme.constant.ts';
import { ColorfulTheme } from '../constant/colorful-theme.constant.ts';
import { HighContrastTheme } from '../constant/high-contrast-theme.constant.ts';
import { NewspaperTheme } from '../constant/newspaper-theme.constant.ts';

import type { ColorSchemaEnum } from '@suuudokuuu/progress';
import type { ThemeInterface } from '@suuudokuuu/theme';

const themes: Record<ThemeEnum, Record<ColorSchemaEnum, ThemeInterface>> = {
    [ThemeEnum.BlackAndWhite]: BWTheme,
    [ThemeEnum.Colorful]: ColorfulTheme,
    [ThemeEnum.Newspaper]: NewspaperTheme,
    [ThemeEnum.HighContrast]: HighContrastTheme,
    [ThemeEnum.ColorblindSafe]: ColorblindSafeTheme
};

export const getTheme = (theme: ThemeEnum, colorSchema: ColorSchemaEnum) => themes[theme][colorSchema];
