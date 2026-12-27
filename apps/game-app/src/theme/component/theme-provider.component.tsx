import { ColorSchemaEnum, ThemeEnum } from '@suuudokuuu/progress';
import { ReduceMotionContext } from '@suuudokuuu/ui';
import { DarkTheme, DefaultTheme, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import { useEffect } from 'react';
import { Appearance, Platform } from 'react-native';
import { UnistylesRuntime } from 'react-native-unistyles';

import { emptyFn, isDefined } from '@rnw-community/shared';

import { useReduceMotion } from '../../preference/hook/use-reduce-motion.hook.ts';
import { useSettings } from '../../preference/hook/use-settings.hook.ts';
import { updateSettings } from '../../preference/util/update-settings.util.ts';
import { ThemeContext } from '../context/theme.context.ts';
import { useCustomThemes } from '../hook/use-custom-themes.hook.ts';
import { isCustomThemeId } from '../type-guard/is-custom-theme-id.type-guard.ts';
import { getTheme } from '../util/get-theme.util.ts';
import { getUnistylesThemeName } from '../util/get-unistyles-theme-name.util.ts';

import type { UnistylesThemesConstant } from '../constant/unistyles-themes.constant.ts';
import type { ThemeIdType } from '../type/theme-id.type.ts';
import type { UnistylesThemeNameType } from '../type/unistyles-theme-name.type.ts';
import type { SettingsType, CustomThemeType } from '@suuudokuuu/progress';
import type { ThemeInterface } from '@suuudokuuu/theme';
import type { ReactNode } from 'react';

type UnistylesThemeType = (typeof UnistylesThemesConstant)['customLight'];

const resolveTheme = (themeId: ThemeIdType, colorSchema: ColorSchemaEnum, customThemes: readonly CustomThemeType[]): ThemeInterface => {
    if (isCustomThemeId(themeId)) {
        const customTheme = customThemes.find(theme => theme.id === themeId);

        if (isDefined(customTheme)) {
            return {
                hasErrorOutline: getTheme(customTheme.sourceTheme, colorSchema).hasErrorOutline,
                colors: customTheme.colors[colorSchema]
            };
        }

        return getTheme(ThemeEnum.BlackAndWhite, colorSchema);
    }

    return getTheme(themeId, colorSchema);
};

interface UnistylesThemeRuntime {
    readonly themeName?: UnistylesThemeNameType;
    readonly setTheme: (themeName: UnistylesThemeNameType) => void;
}

const synchronizeUnistylesTheme = (runtime: UnistylesThemeRuntime, themeName: UnistylesThemeNameType) => {
    if (runtime.themeName !== themeName) {
        runtime.setTheme(themeName);
    }
};

interface UnistylesUpdateRuntime {
    readonly updateTheme: (themeName: UnistylesThemeNameType, updater: (currentTheme: UnistylesThemeType) => UnistylesThemeType) => void;
}

const applyCustomUnistylesTheme = (runtime: UnistylesUpdateRuntime, customTheme: CustomThemeType): void => {
    runtime.updateTheme('customLight', currentTheme => ({ ...currentTheme, colors: customTheme.colors[ColorSchemaEnum.Light] }));
    runtime.updateTheme('customDark', currentTheme => ({ ...currentTheme, colors: customTheme.colors[ColorSchemaEnum.Dark] }));
};

interface Props {
    readonly children: ReactNode;
}

export const ThemeProvider = ({ children }: Props) => {
    const { isDarkColorSchema, theme: selectedTheme } = useSettings();
    const customThemes = useCustomThemes();
    const isMotionReduced = useReduceMotion();

    const colorScheme = isDarkColorSchema ? ColorSchemaEnum.Dark : ColorSchemaEnum.Light;
    const unistylesThemeName = getUnistylesThemeName(selectedTheme, colorScheme);
    const activeCustomTheme = customThemes.find(theme => isCustomThemeId(selectedTheme) && theme.id === selectedTheme);

    useEffect(() => {
        if (isDefined(activeCustomTheme)) {
            applyCustomUnistylesTheme(UnistylesRuntime, activeCustomTheme);
        }

        synchronizeUnistylesTheme(UnistylesRuntime, unistylesThemeName);
    }, [activeCustomTheme, unistylesThemeName]);
    useEffect(() => {
        if (Platform.OS === 'web') {
            document.documentElement.style.colorScheme = colorScheme;

            return;
        }

        Appearance.setColorScheme(colorScheme);
    }, [colorScheme]);

    const changeTheme = (theme: SettingsType['theme']) => {
        void updateSettings({ theme }).catch(emptyFn);
    };

    const theme = resolveTheme(selectedTheme, colorScheme, customThemes);
    const navigationTheme = colorScheme === ColorSchemaEnum.Light ? DefaultTheme : DarkTheme;
    const fullNavigationTheme = {
        ...navigationTheme,
        colors: {
            ...navigationTheme.colors,
            background: theme.colors.background
        }
    };
    const value = { changeTheme, colorScheme, theme };

    return (
        <ThemeContext value={value}>
            <NavigationThemeProvider value={fullNavigationTheme}>
                <ReduceMotionContext value={isMotionReduced}>{children}</ReduceMotionContext>
            </NavigationThemeProvider>
        </ThemeContext>
    );
};
