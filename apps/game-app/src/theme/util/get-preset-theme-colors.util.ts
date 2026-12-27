import { ColorSchemaEnum } from '@suuudokuuu/progress';

import { cloneThemeColors } from './clone-theme-colors.util.ts';
import { getTheme } from './get-theme.util.ts';

import type { CustomThemeType, ThemeEnum } from '@suuudokuuu/progress';

export const getPresetThemeColors = (presetTheme: ThemeEnum): CustomThemeType['colors'] => ({
    [ColorSchemaEnum.Light]: cloneThemeColors(getTheme(presetTheme, ColorSchemaEnum.Light).colors),
    [ColorSchemaEnum.Dark]: cloneThemeColors(getTheme(presetTheme, ColorSchemaEnum.Dark).colors)
});
