import { ColorSchemaEnum } from '@suuudokuuu/progress';
import { createContext } from 'react';

import { emptyFn } from '@rnw-community/shared';

import { BWTheme } from '../constant/bw-theme.constant.ts';

import type { ThemeContextValueInterface } from '../interface/theme-context-value.interface.ts';

export const ThemeContext = createContext<ThemeContextValueInterface>({
    changeTheme: emptyFn,
    colorScheme: ColorSchemaEnum.Light,
    theme: BWTheme[ColorSchemaEnum.Light]
});
