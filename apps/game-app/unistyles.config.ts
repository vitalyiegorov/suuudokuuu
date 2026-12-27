import { ColorSchemaEnum, ThemeEnum } from '@suuudokuuu/progress';
import { Breakpoints } from '@suuudokuuu/theme';
import { Appearance } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { UnistylesThemesConstant } from './src/theme/constant/unistyles-themes.constant.ts';
import { getUnistylesThemeName } from './src/theme/util/get-unistyles-theme-name.util.ts';

import type { ColorSchemeName } from 'react-native';

const getInitialUnistylesThemeName = (colorScheme: ColorSchemeName | null | undefined) =>
    getUnistylesThemeName(ThemeEnum.BlackAndWhite, colorScheme === 'dark' ? ColorSchemaEnum.Dark : ColorSchemaEnum.Light);

StyleSheet.configure({
    settings: {
        initialTheme: () => getInitialUnistylesThemeName(Appearance.getColorScheme()),
        adaptiveThemes: false
    },
    themes: UnistylesThemesConstant,
    breakpoints: Breakpoints
});

type RegisteredUnistylesThemesType = typeof UnistylesThemesConstant;
type RegisteredUnistylesBreakpointsType = typeof Breakpoints;

declare module 'react-native-unistyles' {
    export interface UnistylesThemes extends RegisteredUnistylesThemesType {}
    export interface UnistylesBreakpoints extends RegisteredUnistylesBreakpointsType {}
}
